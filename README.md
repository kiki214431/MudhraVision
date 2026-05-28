# MudhraVision: AI-Driven Pose Correction for Classical Dancers

A full-stack web application that uses Google MediaPipe Pose Landmarker to detect body skeletal coordinates in real-time and provide AI-powered correction for classical Indian dance postures.

## 🎭 Features

- **Real-time Pose Detection**: Live webcam stream analysis with 33-point skeletal detection
- **Mathematical Angle Calculation**: Precise joint angle computation using trigonometry
- **Posture Accuracy Scoring**: Percentage-based accuracy metrics for dance postures
- **Glassmorphism UI**: Modern, minimalist dark-mode interface with neon accents
- **Dual-Panel Dashboard**: 
  - Left: Live video feed with skeleton overlay
  - Right: AI telemetry with angles, accuracy metrics, and corrections
- **Real-time Feedback**: Immediate alignment recommendations

## 🏗️ Architecture

### Backend (Flask + MediaPipe)
- **Framework**: Flask 3.0.0 with CORS support
- **AI Engine**: Google MediaPipe Pose Landmarker for skeletal detection
- **Angle Calculation**: Inverse tangent-based trigonometric calculations
- **API Endpoints**:
  - `GET /health` - Server status check
  - `POST /analyze-frame` - Analyze single image frame
  - `GET /get-baseline-angles` - Retrieve baseline posture angles
  - `POST /feedback` - Collect user feedback

### Frontend (HTML/CSS/JavaScript)
- **Design Pattern**: Glassmorphism with backdrop-filter blur effects
- **Real-time Updates**: WebSocket-ready architecture with polling fallback
- **Visual Language**: Neon Teal (#00f0ff) for success, Neon Red (#ff0055) for corrections
- **Responsive**: Mobile-friendly grid layout

## 📋 Classical Dance Postures Analyzed

1. **Araimandi (Half-sit)**: Knee angle ~110-120°
2. **Arm Extensions**: Elbow angle ~175°
3. **Hip Alignment**: Hip angle ~100°
4. **Back Bend**: Spine angle ~160°
5. **Head Tilt**: Head angle ~45°

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 14+ (optional, for frontend development)
- Modern web browser (Chrome, Firefox, Safari, Edge)
- Webcam for real-time analysis

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Download MediaPipe Pose Landmarker model:
```bash
# The model will auto-download on first run, or manually:
# Place 'pose_landmarker_full.task' in the backend directory
# Download from: https://developers.google.com/mediapipe/solutions/vision/pose_landmarker
```

4. Start Flask server:
```bash
python app.py
```

Server runs on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Start a local web server:
```bash
# Using Python 3
python -m http.server 8000

# Using Python 2
python -m SimpleHTTPServer 8000

# Using Node.js (if installed)
npx http-server
```

3. Open browser and navigate to `http://localhost:8000`

## 💻 Usage

1. **Start Camera**: Click "Start Camera" button to enable webcam
2. **Live Analysis**: The system automatically analyzes poses every 500ms
3. **View Metrics**: Monitor accuracy score and joint angles in real-time
4. **Get Corrections**: View posture corrections in the "Corrections Needed" panel
5. **Submit Feedback**: Share your experience to help improve the system

## 🧮 Mathematical Angle Calculation

The system calculates angles using the dot product formula:

```
cos(θ) = (BA · BC) / (|BA| × |BC|)
θ = arccos(cos(θ))
```

Where B is the vertex (joint), A and C are the adjacent points.

## 📊 API Response Example

```json
{
  "status": "success",
  "analysis": {
    "angles": {
      "left_knee": 112.5,
      "right_knee": 115.0,
      "left_arm": 173.2
    },
    "postures": {
      "araimandi_left": {
        "angle": 112.5,
        "accuracy": 95.2,
        "baseline": 115
      }
    },
    "overall_accuracy": 89.5,
    "correction_flags": [
      {
        "posture": "right_arm_extension",
        "accuracy": 65.0,
        "message": "Adjust right_arm_extension: current 142.0°, target 175.0°"
      }
    ]
  }
}
```

## 🎨 UI Components

### Glassmorphism Elements
- **Backdrop Filter**: `blur(12px)` for glass effect
- **Border**: Semi-transparent white (0.1 opacity)
- **Background**: Semi-transparent white (0.05 opacity)
- **Neon Accents**: 
  - Success: `#00ff88`
  - Warning: `#ffaa00`
  - Error: `#ff0055`

### Responsive Breakpoints
- Desktop: 1400px max-width, 2-column layout
- Tablet: 1024px, single column
- Mobile: 768px and below

## 🔧 Configuration

Edit baseline angles in `app.py`:

```python
BASELINE_ANGLES = {
    'araimandi_knee': {'target': 115, 'tolerance': 10},
    'arm_extension': {'target': 175, 'tolerance': 8},
    # ... more postures
}
```

## 📦 Dependencies

### Backend
- Flask 3.0.0
- MediaPipe 0.10.8
- OpenCV 4.8.1.78
- NumPy 1.24.3
- Pillow 10.0.0

### Frontend
- MediaPipe Drawing Utils (CDN)
- Modern CSS3 (Flexbox, Grid, Backdrop Filter)
- Vanilla JavaScript (ES6+)

## 🐛 Troubleshooting

### Camera Not Working
- Check browser permissions (Settings → Privacy → Camera)
- Ensure only one app is using the camera
- Try a different browser

### Backend Connection Failed
- Verify Flask server is running on `localhost:5000`
- Check CORS settings
- Look for port conflicts

### MediaPipe Model Not Found
- Download `pose_landmarker_full.task` from Google MediaPipe
- Place in `backend/` directory
- Restart Flask server

## 📄 License

Open source project for educational purposes

## 🙏 Acknowledgments

- Google MediaPipe for pose detection technology
- Flask framework for backend
- Modern glassmorphism design principles

---

**Version**: 1.0.0  
**Last Updated**: May 2026  
**Status**: Active Development
