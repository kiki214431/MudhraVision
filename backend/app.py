import os
import cv2
import numpy as np
import base64
from io import BytesIO
from PIL import Image
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
from flask import Flask, request, jsonify
from flask_cors import CORS
import math

app = Flask(__name__)
CORS(app)

# Initialize MediaPipe Pose Landmarker
model_path = os.path.join(os.path.dirname(__file__), 'pose_landmarker_full.task')
BaseOptions = mp.tasks.BaseOptions
PoseLandmarker = mp.tasks.vision.PoseLandmarker
PoseLandmarkerOptions = mp.tasks.vision.PoseLandmarkerOptions
VisionRunningMode = mp.tasks.vision.RunningMode

# Set up pose landmarker options
options = PoseLandmarkerOptions(
    base_options=BaseOptions(model_asset_path=model_path),
    running_mode=VisionRunningMode.IMAGE
)

try:
    pose_landmarker = PoseLandmarker.create_from_options(options)
except Exception as e:
    print(f"Warning: Could not load MediaPipe model: {e}")
    pose_landmarker = None

# Baseline angles for classical dance postures (in degrees)
BASELINE_ANGLES = {
    'araimandi_knee': {'target': 115, 'tolerance': 10},  # Half-sit position
    'araimandi_hip': {'target': 100, 'tolerance': 12},
    'back_bend': {'target': 160, 'tolerance': 15},
    'arm_extension': {'target': 175, 'tolerance': 8},
    'head_tilt': {'target': 45, 'tolerance': 10}
}

def calculate_angle(point_a, point_b, point_c):
    """
    Calculate angle between three points using trigonometry.
    Returns angle in degrees.
    
    Args:
        point_a, point_b, point_c: (x, y) tuples representing joint positions
        point_b is the vertex of the angle
    """
    try:
        # Convert to numpy arrays
        a = np.array(point_a)
        b = np.array(point_b)
        c = np.array(point_c)
        
        # Calculate vectors
        ba = a - b
        bc = c - b
        
        # Calculate angle using dot product and cross product
        cos_angle = np.dot(ba, bc) / (np.linalg.norm(ba) * np.linalg.norm(bc))
        cos_angle = np.clip(cos_angle, -1.0, 1.0)
        angle_rad = np.arccos(cos_angle)
        angle_deg = np.degrees(angle_rad)
        
        return angle_deg
    except Exception as e:
        print(f"Error calculating angle: {e}")
        return None

def analyze_pose(landmarks):
    """
    Analyze pose landmarks and calculate key angles for classical dance postures.
    Returns dictionary with angles and accuracy metrics.
    """
    if not landmarks or len(landmarks) < 33:
        return None
    
    analysis = {
        'angles': {},
        'postures': {},
        'overall_accuracy': 0,
        'correction_flags': []
    }
    
    try:
        # Extract key points (MediaPipe Pose has 33 landmarks)
        # Landmark indices: 11=left_shoulder, 12=right_shoulder, 13=left_elbow, 14=right_elbow,
        # 15=left_wrist, 16=right_wrist, 23=left_hip, 24=right_hip, 25=left_knee, 26=right_knee,
        # 27=left_ankle, 28=right_ankle, 0=nose, 1=left_eye, 2=right_eye, 3=left_ear, 4=right_ear,
        # 5=mouth_left, 6=mouth_right, 7=left_shoulder_top, etc.
        
        # Calculate Araimandi (half-sit) knee angle - left knee
        if len(landmarks) > 26:
            left_hip = (landmarks[23].x, landmarks[23].y)
            left_knee = (landmarks[25].x, landmarks[25].y)
            left_ankle = (landmarks[27].x, landmarks[27].y)
            
            knee_angle = calculate_angle(left_hip, left_knee, left_ankle)
            if knee_angle:
                analysis['angles']['left_knee'] = knee_angle
                baseline = BASELINE_ANGLES['araimandi_knee']
                accuracy = 100 - abs(knee_angle - baseline['target']) / baseline['target'] * 100
                accuracy = max(0, min(100, accuracy))
                analysis['postures']['araimandi_left'] = {
                    'angle': knee_angle,
                    'accuracy': accuracy,
                    'baseline': baseline['target']
                }
        
        # Calculate right knee angle
        if len(landmarks) > 26:
            right_hip = (landmarks[24].x, landmarks[24].y)
            right_knee = (landmarks[26].x, landmarks[26].y)
            right_ankle = (landmarks[28].x, landmarks[28].y)
            
            knee_angle = calculate_angle(right_hip, right_knee, right_ankle)
            if knee_angle:
                analysis['angles']['right_knee'] = knee_angle
                baseline = BASELINE_ANGLES['araimandi_knee']
                accuracy = 100 - abs(knee_angle - baseline['target']) / baseline['target'] * 100
                accuracy = max(0, min(100, accuracy))
                analysis['postures']['araimandi_right'] = {
                    'angle': knee_angle,
                    'accuracy': accuracy,
                    'baseline': baseline['target']
                }
        
        # Calculate arm extension angle - left
        if len(landmarks) > 15:
            left_shoulder = (landmarks[11].x, landmarks[11].y)
            left_elbow = (landmarks[13].x, landmarks[13].y)
            left_wrist = (landmarks[15].x, landmarks[15].y)
            
            arm_angle = calculate_angle(left_shoulder, left_elbow, left_wrist)
            if arm_angle:
                analysis['angles']['left_arm'] = arm_angle
                baseline = BASELINE_ANGLES['arm_extension']
                accuracy = 100 - abs(arm_angle - baseline['target']) / baseline['target'] * 100
                accuracy = max(0, min(100, accuracy))
                analysis['postures']['left_arm_extension'] = {
                    'angle': arm_angle,
                    'accuracy': accuracy,
                    'baseline': baseline['target']
                }
        
        # Calculate arm extension angle - right
        if len(landmarks) > 16:
            right_shoulder = (landmarks[12].x, landmarks[12].y)
            right_elbow = (landmarks[14].x, landmarks[14].y)
            right_wrist = (landmarks[16].x, landmarks[16].y)
            
            arm_angle = calculate_angle(right_shoulder, right_elbow, right_wrist)
            if arm_angle:
                analysis['angles']['right_arm'] = arm_angle
                baseline = BASELINE_ANGLES['arm_extension']
                accuracy = 100 - abs(arm_angle - baseline['target']) / baseline['target'] * 100
                accuracy = max(0, min(100, accuracy))
                analysis['postures']['right_arm_extension'] = {
                    'angle': arm_angle,
                    'accuracy': accuracy,
                    'baseline': baseline['target']
                }
        
        # Calculate hip angle (torso alignment)
        if len(landmarks) > 24:
            left_shoulder = (landmarks[11].x, landmarks[11].y)
            left_hip = (landmarks[23].x, landmarks[23].y)
            left_knee = (landmarks[25].x, landmarks[25].y)
            
            hip_angle = calculate_angle(left_shoulder, left_hip, left_knee)
            if hip_angle:
                analysis['angles']['left_hip'] = hip_angle
                baseline = BASELINE_ANGLES['araimandi_hip']
                accuracy = 100 - abs(hip_angle - baseline['target']) / baseline['target'] * 100
                accuracy = max(0, min(100, accuracy))
                analysis['postures']['left_hip'] = {
                    'angle': hip_angle,
                    'accuracy': accuracy,
                    'baseline': baseline['target']
                }
        
        # Calculate overall accuracy
        if analysis['postures']:
            overall_acc = np.mean([p['accuracy'] for p in analysis['postures'].values()])
            analysis['overall_accuracy'] = round(overall_acc, 2)
            
            # Generate correction flags
            for posture_name, posture_data in analysis['postures'].items():
                if posture_data['accuracy'] < 70:
                    analysis['correction_flags'].append({
                        'posture': posture_name,
                        'accuracy': posture_data['accuracy'],
                        'message': f"Adjust {posture_name}: current {posture_data['angle']:.1f}°, target {posture_data['baseline']:.1f}°"
                    })
        
        return analysis
    
    except Exception as e:
        print(f"Error analyzing pose: {e}")
        return None

def process_image_frame(image_data):
    """
    Process a base64 encoded image frame and extract pose landmarks.
    Returns landmarks and analysis.
    """
    try:
        # Decode base64 image
        if isinstance(image_data, str):
            image_data = image_data.split(',')[1] if ',' in image_data else image_data
            image_bytes = base64.b64decode(image_data)
            image = Image.open(BytesIO(image_bytes))
            image_np = np.array(image)
        else:
            image_np = image_data
        
        # Convert RGB if needed
        if len(image_np.shape) == 2:
            image_np = cv2.cvtColor(image_np, cv2.COLOR_GRAY2RGB)
        elif image_np.shape[2] == 4:
            image_np = cv2.cvtColor(image_np, cv2.COLOR_RGBA2RGB)
        
        # Create MediaPipe Image
        if pose_landmarker:
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=image_np)
            detection_result = pose_landmarker.detect(mp_image)
            
            if detection_result.pose_landmarks:
                landmarks = detection_result.pose_landmarks[0]
                pose_analysis = analyze_pose(landmarks)
                return landmarks, pose_analysis, image_np
        
        return None, None, image_np
    
    except Exception as e:
        print(f"Error processing frame: {e}")
        return None, None, None

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'MudhraVision AI Pose Analyzer',
        'version': '1.0.0'
    })

@app.route('/analyze-frame', methods=['POST'])
def analyze_frame():
    """
    Analyze a single frame for pose correction.
    Expects base64 encoded image in request body.
    """
    try:
        data = request.get_json()
        image_data = data.get('image')
        
        if not image_data:
            return jsonify({'error': 'No image data provided'}), 400
        
        landmarks, analysis, image_np = process_image_frame(image_data)
        
        if not analysis:
            return jsonify({
                'error': 'No pose detected',
                'status': 'no_detection'
            }), 400
        
        return jsonify({
            'status': 'success',
            'analysis': analysis,
            'landmarks_count': len(landmarks) if landmarks else 0
        })
    
    except Exception as e:
        print(f"Error in analyze_frame: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/get-baseline-angles', methods=['GET'])
def get_baseline_angles():
    """Get baseline angles for classical dance postures"""
    return jsonify({
        'baseline_angles': BASELINE_ANGLES,
        'description': 'Target angles for classical Indian dance (Bharatanatyam) postures'
    })

@app.route('/feedback', methods=['POST'])
def feedback():
    """Receive and log user feedback"""
    try:
        data = request.get_json()
        feedback_text = data.get('feedback', '')
        accuracy_rating = data.get('rating', 0)
        
        print(f"Feedback received: {feedback_text} (Rating: {accuracy_rating})")
        
        return jsonify({
            'status': 'feedback_received',
            'message': 'Thank you for your feedback!'
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print("Starting MudhraVision AI Pose Analyzer...")
    print("Available endpoints:")
    print("  GET  /health")
    print("  POST /analyze-frame (send base64 image)")
    print("  GET  /get-baseline-angles")
    print("  POST /feedback")
    app.run(debug=True, host='0.0.0.0', port=5000)
