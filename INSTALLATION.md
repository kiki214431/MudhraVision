# MudhraVision Installation & Setup Guide

## Prerequisites

### System Requirements
- **OS**: Windows 10+, macOS 10.14+, or Linux (Ubuntu 18.04+)
- **Python**: 3.8 or higher
- **RAM**: 4GB minimum (8GB recommended)
- **Webcam**: Required for real-time pose detection
- **Browser**: Chrome 90+, Firefox 88+, Safari 14+, or Edge 90+

### Software to Install

1. **Python 3.8+**
   - Download: https://www.python.org/downloads/
   - During installation, check "Add Python to PATH"

2. **Git** (Optional, for version control)
   - Download: https://git-scm.com/downloads

3. **Code Editor** (Optional, for development)
   - VS Code: https://code.visualstudio.com/
   - PyCharm Community: https://www.jetbrains.com/pycharm/

## Installation Steps

### Step 1: Clone/Download Project

```bash
# Option A: Using Git (if installed)
git clone <repository-url>
cd Mudhravision

# Option B: Manual download
# Download the ZIP file and extract to your desired location
```

### Step 2: Run Setup Script

#### Windows:
```bash
setup.bat
```

#### macOS/Linux:
```bash
chmod +x setup.sh
./setup.sh
```

#### Manual Setup (All Platforms):

1. Create virtual environment:
```bash
python -m venv venv
```

2. Activate virtual environment:

   **Windows:**
   ```bash
   venv\Scripts\activate.bat
   ```

   **macOS/Linux:**
   ```bash
   source venv/bin/activate
   ```

3. Install backend dependencies:
```bash
cd backend
pip install -r requirements.txt
cd ..
```

### Step 3: Download MediaPipe Model

1. Visit: https://developers.google.com/mediapipe/solutions/vision/pose_landmarker
2. Download the "Pose Landmarker Full" model file
   - File: `pose_landmarker_full.task`
3. Place the file in the `backend/` directory

Alternative: The model will auto-download on first run (if internet is available)

### Step 4: Configure Environment (Optional)

1. Copy environment template:
```bash
cp .env.example .env
```

2. Edit `.env` if you need custom settings (usually not required)

### Step 5: Start Backend Server

```bash
# Make sure virtual environment is activated
python backend/app.py
```

Expected output:
```
Starting MudhraVision AI Pose Analyzer...
Available endpoints:
  GET  /health
  POST /analyze-frame (send base64 image)
  GET  /get-baseline-angles
  POST /feedback
Running on http://0.0.0.0:5000/ (Press CTRL+C to quit)
```

**Server is running on:** `http://localhost:5000`

### Step 6: Start Frontend Server

Open a new terminal/command prompt:

```bash
# Navigate to frontend directory
cd frontend

# Start web server (choose one):

# Option A: Python 3
python -m http.server 8000

# Option B: Python 2
python -m SimpleHTTPServer 8000

# Option C: Node.js (if installed)
npx http-server
```

Expected output:
```
Serving HTTP on 0.0.0.0 port 8000
```

**Frontend is running on:** `http://localhost:8000`

### Step 7: Open Application

Open your web browser and navigate to:
```
http://localhost:8000
```

## First Time Usage

1. **Check Connection Status**: Top-right corner should show "Connected"
2. **Allow Camera Access**: Browser will ask for camera permission
3. **Click "Start Camera"**: Begin live pose detection
4. **Monitor Dashboard**: Watch real-time accuracy scores and angles

## Troubleshooting

### Issue: Python not recognized
**Solution**: 
- Ensure Python is installed and added to PATH
- Restart terminal/command prompt after Python installation
- Use `python3` instead of `python` on macOS/Linux

### Issue: Camera permission denied
**Solution**:
- Check browser settings: Settings → Privacy → Camera
- Allow access for `localhost:8000`
- Close other apps using the camera
- Restart browser

### Issue: Backend connection failed
**Solution**:
- Verify Flask server is running (`python backend/app.py`)
- Check port 5000 is not blocked by firewall
- Use `netstat -a` to check port availability
- Try a different port if 5000 is occupied

### Issue: MediaPipe model not found
**Solution**:
- Download `pose_landmarker_full.task` manually
- Place it in `backend/` directory
- Restart Flask server
- Check file permissions

### Issue: Webcam showing but no pose detected
**Solution**:
- Ensure good lighting conditions
- Position yourself fully in frame
- Move closer to camera
- Check your browser's console for errors (F12)

### Issue: High CPU usage
**Solution**:
- Reduce analysis frequency in `main.js` (increase `ANALYSIS_INTERVAL_MS`)
- Lower webcam resolution
- Close other browser tabs/applications

## Advanced Configuration

### Change Backend Port
Edit `app.py` (last line):
```python
app.run(debug=True, host='0.0.0.0', port=8080)  # Change 5000 to 8080
```

### Change Frontend Port
In terminal:
```bash
python -m http.server 9000  # Use port 9000 instead of 8000
```

### Update API URL in Frontend
Edit `frontend/main.js`:
```javascript
const API_BASE_URL = 'http://localhost:5000';  // Change port if needed
```

### Adjust Analysis Frequency
Edit `frontend/main.js`:
```javascript
const ANALYSIS_INTERVAL_MS = 500;  // Change to 1000 for slower analysis
```

### Modify Baseline Angles
Edit `backend/app.py`:
```python
BASELINE_ANGLES = {
    'araimandi_knee': {'target': 115, 'tolerance': 10},  # Adjust target and tolerance
    # ... more postures
}
```

## Network Setup (Optional)

To access from other devices on the same network:

1. Find your computer's IP address:
   - Windows: `ipconfig` (look for "IPv4 Address")
   - macOS/Linux: `ifconfig` (look for "inet")

2. Update `frontend/main.js`:
```javascript
const API_BASE_URL = 'http://<your-ip>:5000';  // Replace <your-ip> with actual IP
```

3. Access from other device:
```
http://<your-ip>:8000
```

## Performance Optimization

1. **For Low-End Machines**:
   - Reduce webcam resolution
   - Increase analysis interval to 1000ms
   - Lower canvas resolution

2. **For High Performance**:
   - Reduce analysis interval to 250ms
   - Increase resolution
   - Enable GPU acceleration (requires CUDA/TensorFlow GPU)

## Deployment (Production)

For production deployment:

1. Set `FLASK_DEBUG = False` in backend
2. Use production WSGI server (Gunicorn, uWSGI)
3. Enable HTTPS/SSL
4. Use reverse proxy (Nginx, Apache)
5. Configure proper CORS origins
6. Set up database for feedback storage

## Getting Help

- Check browser console: Press F12 → Console tab
- Check backend logs: Terminal where Flask is running
- Review `README.md` for feature documentation
- Check error messages carefully for hints

## Next Steps

After successful installation:
1. Start camera and explore pose detection
2. Test different dance postures
3. Review accuracy feedback
4. Submit feedback to help improve the system
5. Refer to `README.md` for feature documentation

---

**Enjoy MudhraVision!** 🎭
