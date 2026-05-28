// MudhraVision Main Application Script
const API_BASE_URL = 'http://localhost:5000';

// Elements
const webcamElement = document.getElementById('webcam');
const canvasElement = document.getElementById('poseCanvas');
const canvasContext = canvasElement.getContext('2d');
const startCameraBtn = document.getElementById('startCameraBtn');
const stopCameraBtn = document.getElementById('stopCameraBtn');
const uploadBtn = document.getElementById('uploadBtn');
const videoUpload = document.getElementById('videoUpload');
const connectionStatus = document.getElementById('connectionStatus');
const statusText = document.getElementById('statusText');
const cameraStatus = document.getElementById('cameraStatus');
const feedbackInput = document.getElementById('feedbackInput');
const submitFeedbackBtn = document.getElementById('submitFeedbackBtn');

// State
let isStreaming = false;
let mediaStream = null;
let analysisInterval = null;
const ANALYSIS_INTERVAL_MS = 500; // Analyze every 500ms

// MediaPipe Pose Landmarker (loaded on demand)
let poseLandmarker = null;
let poseDetectionReady = false;

// Skeleton connections for drawing
const SKELETON_CONNECTIONS = [
    // Torso
    [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
    // Left leg
    [11, 23], [23, 25], [25, 27],
    // Right leg
    [12, 24], [24, 26], [26, 28],
    // Head
    [0, 1], [1, 3], [0, 2], [2, 4], [5, 6],
    // Additional connections
    [9, 10]
];

// Initialize connection status check
async function checkConnectionStatus() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        if (response.ok) {
            setConnectionStatus(true);
            console.log('✓ Connected to Backend');
        } else {
            setConnectionStatus(false);
        }
    } catch (error) {
        setConnectionStatus(false);
        console.error('Connection error:', error);
    }
}

function setConnectionStatus(isConnected) {
    const indicator = connectionStatus.querySelector('.status-indicator');
    if (isConnected) {
        indicator.style.backgroundColor = 'var(--neon-teal)';
        statusText.textContent = 'Connected';
        statusText.style.color = 'var(--neon-teal)';
    } else {
        indicator.style.backgroundColor = 'var(--neon-red)';
        statusText.textContent = 'Disconnected';
        statusText.style.color = 'var(--neon-red)';
    }
}

// Initialize MediaPipe Pose Landmarker
async function initializePoseLandmarker() {
    try {
        const { Pose } = await import('https://cdn.jsdelivr.net/npm/@mediapipe/pose');
        const { drawConnectors, drawLandmarks, LandmarkGrid } = await import(
            'https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils'
        );

        console.log('MediaPipe Pose loaded');
        poseDetectionReady = true;
    } catch (error) {
        console.error('Error loading MediaPipe:', error);
        showAlert('MediaPipe library failed to load. Using server-side detection.');
    }
}

// Start webcam stream
async function startCamera() {
    try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false
        });

        webcamElement.srcObject = mediaStream;
        
        webcamElement.onloadedmetadata = () => {
            canvasElement.width = webcamElement.videoWidth;
            canvasElement.height = webcamElement.videoHeight;
            isStreaming = true;
            startCameraBtn.disabled = true;
            stopCameraBtn.disabled = false;
            cameraStatus.textContent = '🎥 Camera Active';
            cameraStatus.style.background = 'rgba(0, 255, 136, 0.9)';
            
            // Start analysis loop
            analyzeStream();
        };
    } catch (error) {
        console.error('Error accessing camera:', error);
        showAlert('Could not access camera. Please check permissions.');
        cameraStatus.textContent = '❌ Camera Error';
        cameraStatus.style.background = 'rgba(255, 0, 85, 0.9)';
    }
}

// Stop webcam stream
function stopCamera() {
    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
        webcamElement.srcObject = null;
        isStreaming = false;
    }
    
    if (analysisInterval) {
        clearInterval(analysisInterval);
        analysisInterval = null;
    }
    
    startCameraBtn.disabled = false;
    stopCameraBtn.disabled = true;
    cameraStatus.textContent = '⏸ Camera Stopped';
    cameraStatus.style.background = 'rgba(255, 170, 0, 0.9)';
    
    // Clear canvas
    canvasContext.clearRect(0, 0, canvasElement.width, canvasElement.height);
}

// Analyze stream frames
function analyzeStream() {
    if (!isStreaming || !webcamElement.videoWidth) return;
    
    analysisInterval = setInterval(() => {
        if (isStreaming && webcamElement.videoWidth > 0) {
            captureAndAnalyzeFrame();
        }
    }, ANALYSIS_INTERVAL_MS);
}

// Capture frame and send to backend
async function captureAndAnalyzeFrame() {
    try {
        // Draw current video frame to canvas
        canvasContext.drawImage(webcamElement, 0, 0, canvasElement.width, canvasElement.height);
        
        // Get image data as base64
        const imageData = canvasElement.toDataURL('image/jpeg', 0.8);
        
        // Send to backend for analysis
        const response = await fetch(`${API_BASE_URL}/analyze-frame`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ image: imageData })
        });

        if (response.ok) {
            const result = await response.json();
            if (result.status === 'success') {
                updateDashboard(result.analysis);
                drawSkeletonOverlay();
            }
        }
    } catch (error) {
        console.error('Error analyzing frame:', error);
    }
}

// Update dashboard with analysis results
function updateDashboard(analysis) {
    // Update accuracy score
    const accuracyScore = analysis.overall_accuracy || 0;
    document.getElementById('accuracyScore').textContent = Math.round(accuracyScore);
    
    const progressBar = document.getElementById('accuracyProgressBar');
    progressBar.style.width = accuracyScore + '%';
    
    // Update status text
    const statusElement = document.getElementById('accuracyStatus');
    if (accuracyScore >= 90) {
        statusElement.textContent = '✓ Perfect Alignment!';
        statusElement.style.color = 'var(--success)';
    } else if (accuracyScore >= 70) {
        statusElement.textContent = '◐ Good Posture';
        statusElement.style.color = 'var(--neon-teal)';
    } else {
        statusElement.textContent = '✕ Needs Correction';
        statusElement.style.color = 'var(--neon-red)';
    }
    
    // Update individual angles
    const angles = analysis.angles || {};
    updateAngleDisplay('leftKneeAngle', angles.left_knee, 'leftKneeProgress');
    updateAngleDisplay('rightKneeAngle', angles.right_knee, 'rightKneeProgress');
    updateAngleDisplay('leftArmAngle', angles.left_arm, 'leftArmProgress');
    updateAngleDisplay('rightArmAngle', angles.right_arm, 'rightArmProgress');
    updateAngleDisplay('leftHipAngle', angles.left_hip, 'leftHipProgress');
    
    // Update posture analysis
    updatePostureAnalysis(analysis.postures || {});
    
    // Update correction flags
    updateCorrectionFlags(analysis.correction_flags || []);
}

function updateAngleDisplay(elementId, angle, progressId) {
    const element = document.getElementById(elementId);
    const progressElement = document.getElementById(progressId);
    
    if (angle !== undefined && angle !== null) {
        element.textContent = Math.round(angle * 10) / 10 + '°';
        
        // Calculate accuracy for this angle (assuming tolerance of 20 degrees)
        const accuracy = Math.max(0, 100 - Math.abs(angle - 110) / 110 * 100);
        progressElement.style.setProperty('--progress-width', accuracy + '%');
        progressElement.style.opacity = '1';
    } else {
        element.textContent = '--°';
        progressElement.style.opacity = '0.3';
    }
}

function updatePostureAnalysis(postures) {
    const container = document.getElementById('postureAnalysis');
    
    if (Object.keys(postures).length === 0) {
        container.innerHTML = '<div class="analysis-item empty">No pose detected</div>';
        return;
    }
    
    let html = '';
    for (const [postureName, data] of Object.entries(postures)) {
        const accuracy = Math.round(data.accuracy);
        const statusIcon = accuracy >= 80 ? '✓' : accuracy >= 60 ? '◐' : '✕';
        const statusColor = accuracy >= 80 ? 'var(--success)' : accuracy >= 60 ? 'var(--neon-teal)' : 'var(--neon-red)';
        
        html += `
            <div class="analysis-item">
                <div class="item-title">${statusIcon} ${formatPostureName(postureName)}</div>
                <div class="item-value">
                    Angle: ${Math.round(data.angle * 10) / 10}° | 
                    Target: ${Math.round(data.baseline)}° | 
                    Accuracy: <span style="color: ${statusColor}">${accuracy}%</span>
                </div>
            </div>
        `;
    }
    container.innerHTML = html;
}

function updateCorrectionFlags(flags) {
    const container = document.getElementById('correctionFlags');
    
    if (flags.length === 0) {
        container.innerHTML = '<div class="correction-item empty">✓ All postures aligned perfectly!</div>';
        return;
    }
    
    let html = '';
    for (const flag of flags) {
        html += `
            <div class="correction-item">
                <div class="item-title">⚠ ${formatPostureName(flag.posture)}</div>
                <div class="item-value">${flag.message}</div>
            </div>
        `;
    }
    container.innerHTML = html;
}

// Format posture names for display
function formatPostureName(name) {
    return name
        .replace(/_/g, ' ')
        .replace(/\b\w/g, char => char.toUpperCase());
}

// Draw skeleton overlay on canvas
function drawSkeletonOverlay() {
    // Simple skeleton drawing (would need actual landmark data for full implementation)
    canvasContext.strokeStyle = 'rgba(0, 240, 255, 0.8)';
    canvasContext.lineWidth = 3;
    canvasContext.fillStyle = 'rgba(0, 240, 255, 0.6)';
}

// Upload and analyze video file
uploadBtn.addEventListener('click', async () => {
    const file = videoUpload.files[0];
    if (!file) {
        showAlert('Please select a video file');
        return;
    }
    
    // Show upload progress
    uploadBtn.disabled = true;
    uploadBtn.textContent = 'Analyzing...';
    
    try {
        // Read file as base64
        const reader = new FileReader();
        reader.onload = async (e) => {
            const base64 = e.target.result.split(',')[1];
            
            // For video, we would need to extract frames and send them
            showAlert('Video analysis feature coming soon. Please use live camera for now.');
            uploadBtn.disabled = false;
            uploadBtn.textContent = 'Analyze Video';
        };
        reader.readAsDataURL(file);
    } catch (error) {
        console.error('Error uploading video:', error);
        showAlert('Error processing video');
        uploadBtn.disabled = false;
        uploadBtn.textContent = 'Analyze Video';
    }
}

// Feedback submission
submitFeedbackBtn.addEventListener('click', async () => {
    const feedback = feedbackInput.value.trim();
    
    if (!feedback) {
        showAlert('Please enter feedback');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/feedback`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                feedback: feedback,
                rating: 5
            })
        });
        
        if (response.ok) {
            showAlert('Thank you for your feedback!');
            feedbackInput.value = '';
        }
    } catch (error) {
        console.error('Error submitting feedback:', error);
        showAlert('Error submitting feedback');
    }
}

// Show alert/notification
function showAlert(message) {
    // Create a simple alert notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: rgba(0, 240, 255, 0.9);
        color: #000;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        box-shadow: 0 0 20px rgba(0, 240, 255, 0.6);
        z-index: 1000;
        font-weight: 600;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles for alerts
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Event listeners
startCameraBtn.addEventListener('click', startCamera);
stopCameraBtn.addEventListener('click', stopCamera);

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎭 MudhraVision Initializing...');
    
    // Check backend connection
    checkConnectionStatus();
    
    // Check connection periodically
    setInterval(checkConnectionStatus, 5000);
    
    // Initialize MediaPipe
    initializePoseLandmarker();
    
    // Set canvas dimensions
    if (webcamElement.videoWidth) {
        canvasElement.width = webcamElement.videoWidth;
        canvasElement.height = webcamElement.videoHeight;
    }
    
    console.log('✓ MudhraVision Ready');
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (isStreaming) {
        stopCamera();
    }
});
