# MudhraVision - Quick Reference Guide

## 🚀 Quick Start (Copy & Paste)

### Windows Users
```batch
cd c:\Mudhravision
setup.bat
```

### macOS/Linux Users
```bash
cd ~/Mudhravision
chmod +x setup.sh
./setup.sh
```

---

## 📋 Pre-Launch Checklist

- [ ] Downloaded `pose_landmarker_full.task` and placed in `backend/`
- [ ] Virtual environment activated
- [ ] Backend dependencies installed
- [ ] Webcam permissions granted

---

## ▶️ Starting the Application

### Terminal 1: Start Backend
```bash
python backend/app.py
# Expected: "Running on http://0.0.0.0:5000"
```

### Terminal 2: Start Frontend
```bash
cd frontend
python -m http.server 8000
# Expected: "Serving HTTP on 0.0.0.0 port 8000"
```

### Browser: Open Application
```
http://localhost:8000
```

---

## 🎯 Main Controls

| Action | Steps |
|--------|-------|
| **Start Pose Detection** | Click "Start Camera" button |
| **Stop Detection** | Click "Stop Camera" button |
| **View Accuracy** | Check top card in right panel |
| **Check Corrections** | See "Corrections Needed" section |
| **Submit Feedback** | Type in textarea and click button |

---

## 📊 Dashboard Panels

### Left Panel: Video Feed
- Shows live webcam stream
- Displays skeleton overlay
- Shows camera status

### Right Panel: Telemetry
- **Posture Accuracy Score**: Overall accuracy percentage
- **Joint Angles**: Individual angle measurements
- **Posture Analysis**: Breakdown by posture
- **Corrections Needed**: Misalignment flags
- **Feedback**: Submit improvement suggestions

---

## 🔧 Common Configuration Changes

### Change Analysis Speed
Edit `frontend/main.js` (line ~16):
```javascript
const ANALYSIS_INTERVAL_MS = 500;  // Change to 1000 for slower
```

### Change Backend Port
Edit `backend/app.py` (last line):
```python
app.run(debug=True, host='0.0.0.0', port=8080)  # Change 5000 to 8080
```
Then update `frontend/main.js`:
```javascript
const API_BASE_URL = 'http://localhost:8080';
```

### Adjust Baseline Angles
Edit `backend/app.py` (line ~28-35):
```python
BASELINE_ANGLES = {
    'araimandi_knee': {'target': 115, 'tolerance': 10},  # Modify target/tolerance
}
```

---

## 🐛 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| **"Cannot GET /"** | Make sure frontend server is running on port 8000 |
| **Connection error** | Verify Flask is running on port 5000 |
| **Camera blocked** | Check browser permissions (Settings → Privacy → Camera) |
| **No pose detected** | Improve lighting, position body fully in frame |
| **"Module not found"** | Run `pip install -r backend/requirements.txt` |

---

## 📁 Key Files to Know

| File | Purpose | Edit When |
|------|---------|-----------|
| `backend/app.py` | Backend logic | Adding features, changing angles |
| `frontend/main.js` | Real-time logic | Changing analysis frequency |
| `frontend/styles.css` | UI styling | Changing colors, layout |
| `frontend/index.html` | HTML structure | Adding new elements |

---

## 🎨 Color Reference

Use these colors in CSS or for UI customization:
```css
--neon-teal: #00f0ff;      /* Primary accent */
--neon-red: #ff0055;       /* Error/Correction */
--neon-orange: #ff6b35;    /* Warning */
--neon-purple: #b000d4;    /* Secondary accent */
--success: #00ff88;        /* Success indicator */
--dark-bg: #0a0e27;        /* Background */
```

---

## 📦 Dependencies at a Glance

**Backend:**
- Flask 3.0.0
- MediaPipe 0.10.8
- OpenCV 4.8.1.78
- NumPy 1.24.3

**Frontend:**
- HTML5
- CSS3
- JavaScript (ES6+)
- MediaPipe CDN

---

## 🧮 Mathematical Reference

**Angle Calculation:**
```
Vector BA = A - B
Vector BC = C - B
cos(angle) = (BA · BC) / (|BA| × |BC|)
angle_degrees = arccos(angle) × (180/π)
```

**Accuracy Score:**
```
accuracy = 100 - (|measured_angle - baseline_angle| / baseline_angle) × 100
```

---

## 🌐 Network Access

### Local Machine
```
http://localhost:8000
```

### From Other Device on Network
1. Find computer IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. Update frontend: Edit `main.js`
```javascript
const API_BASE_URL = 'http://192.168.X.X:5000';  // Replace with your IP
```
3. Access from other device:
```
http://192.168.X.X:8000
```

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| F12 | Open Developer Console |
| Ctrl+C | Stop running server (in terminal) |
| Ctrl+L | Clear console |

---

## 📱 Supported Browsers

✅ Chrome 90+
✅ Firefox 88+
✅ Safari 14+
✅ Edge 90+

---

## 💾 File Locations

```
Backend Files:
  c:\Mudhravision\backend\app.py
  c:\Mudhravision\backend\requirements.txt

Frontend Files:
  c:\Mudhravision\frontend\index.html
  c:\Mudhravision\frontend\styles.css
  c:\Mudhravision\frontend\main.js

Config Files:
  c:\Mudhravision\.env
  c:\Mudhravision\.env.example

Documentation:
  c:\Mudhravision\README.md
  c:\Mudhravision\INSTALLATION.md
  c:\Mudhravision\DEVELOPMENT.md
```

---

## 🚨 Error Messages Guide

| Error | Meaning | Fix |
|-------|---------|-----|
| "Address already in use" | Port is occupied | Use different port or close other app |
| "Module 'mediapipe' not found" | MediaPipe not installed | Run `pip install -r requirements.txt` |
| "No webcam detected" | Camera permission denied | Grant camera permission in browser |
| "Cannot connect to Flask" | Backend not running | Start Flask server first |
| "Pose model not loaded" | Model file missing | Download and place in backend/ |

---

## 📞 Help Resources

1. **Error Console**: Press F12 in browser
2. **Backend Logs**: Check terminal where Flask is running
3. **Documentation**: See README.md, INSTALLATION.md
4. **Code Comments**: Review comments in app.py and main.js

---

## ✅ Testing Checklist

After startup:
- [ ] Status shows "Connected"
- [ ] Click "Start Camera" - camera should activate
- [ ] Your skeleton appears with lines
- [ ] Accuracy score updates
- [ ] Angles display in dashboard
- [ ] Move around - values should change
- [ ] Stop Camera - stream should stop

---

## 🎓 Key Concepts

**MediaPipe Pose**: Detects 33 skeletal landmarks on human body
**Landmark**: A single detected joint point (x, y, z coordinates)
**Angle**: Calculated between 3 landmarks (vertex + 2 sides)
**Accuracy**: Percentage match to baseline angle
**Baseline**: Target angle for proper posture

---

## 🚀 Performance Tips

- **Reduce lag**: Lower `ANALYSIS_INTERVAL_MS` (but increases CPU)
- **Lower CPU**: Increase `ANALYSIS_INTERVAL_MS` (but slower updates)
- **Better accuracy**: Improve lighting and position

---

## 📊 Dashboard Metrics Guide

| Metric | What It Means | Target |
|--------|---------------|--------|
| **Posture Accuracy %** | Overall alignment quality | 90%+ |
| **Joint Angles (°)** | Current angle at each joint | Within tolerance |
| **Accuracy per Posture** | Individual posture accuracy | 80%+ |
| **Correction Flags** | What needs adjustment | 0 flags (all green) |

---

## 🎭 Classical Dance Postures

| Posture | Joint | Target Angle | Purpose |
|---------|-------|--------------|---------|
| Araimandi | Knee | 110-120° | Half-sit position |
| - | Hip | 100° | Torso alignment |
| Arm Extension | Elbow | ~175° | Full arm stretch |
| Back Bend | Spine | ~160° | Backward arch |
| Head Tilt | Head | ~45° | Angled head position |

---

## 🔒 Privacy & Security

- No data is stored (unless feedback sent)
- All processing is local (images not uploaded permanently)
- CORS disabled for production
- Use HTTPS for production deployment

---

**Last Updated**: May 28, 2026  
**Version**: 1.0.0

💡 **Tip**: Bookmark this page or save it as reference!

---

🎭 **Happy Dancing with MudhraVision!**
