# MudhraVision - Getting Started Guide

## 🎭 Welcome to MudhraVision!

This guide will take you from zero to running the application in **less than 10 minutes**.

---

## ⏱️ Estimated Time: 8-10 minutes

---

## 📋 Pre-Installation Requirements

### Check These First:

- [ ] **Windows 10+**, macOS 10.14+, or Linux (Ubuntu 18.04+)
- [ ] **Python 3.8 or higher** installed
  - Check: Open terminal/command prompt and type `python --version`
  - If not installed: Download from https://www.python.org/downloads/
- [ ] **Webcam** working and accessible
- [ ] **2GB free disk space**
- [ ] **Internet connection** (for downloading dependencies and model)

### Verify Python Installation:

**Windows:**
```cmd
python --version
```

**macOS/Linux:**
```bash
python3 --version
```

If not found, download and install from https://www.python.org/

---

## 🚀 Step-by-Step Installation

### STEP 1: Download MediaPipe Model (2-3 minutes)

This is required before starting!

1. Visit: https://developers.google.com/mediapipe/solutions/vision/pose_landmarker
2. Look for "**Pose Landmarker Full**" model
3. Click download button
4. Save as: `pose_landmarker_full.task`
5. **Move file to**: `c:\Mudhravision\backend\` folder

**✅ Done when:** File exists at `c:\Mudhravision\backend\pose_landmarker_full.task`

---

### STEP 2: Run Setup Script (3-5 minutes)

#### Windows Users:

1. Open **Command Prompt** (Win + R, type `cmd`, press Enter)
2. Copy and paste:
   ```cmd
   cd c:\Mudhravision
   setup.bat
   ```
3. Wait for it to complete (you'll see "Setup Complete!")
4. Press any key to close

#### macOS/Linux Users:

1. Open **Terminal**
2. Copy and paste:
   ```bash
   cd ~/Mudhravision
   chmod +x setup.sh
   ./setup.sh
   ```
3. Wait for completion

**✅ Done when:** You see "Setup Complete!" message

---

### STEP 3: Verify Installation (1 minute)

**Windows:**
```cmd
cd c:\Mudhravision
venv\Scripts\activate.bat
python backend/app.py --help
```

**macOS/Linux:**
```bash
cd ~/Mudhravision
source venv/bin/activate
python backend/app.py --help
```

You should see help text. If yes, everything is installed! ✅

---

## ▶️ Launching MudhraVision

### Option A: Quick Start (Recommended)

#### Terminal 1 - Backend:
**Windows:**
```cmd
cd c:\Mudhravision
venv\Scripts\activate.bat
python backend/app.py
```

**macOS/Linux:**
```bash
cd ~/Mudhravision
source venv/bin/activate
python backend/app.py
```

**Expected output:**
```
Starting MudhraVision AI Pose Analyzer...
Running on http://0.0.0.0:5000/
```

**✅ If you see this, backend is ready!**

#### Terminal 2 - Frontend:
**Windows:**
```cmd
cd c:\Mudhravision\frontend
python -m http.server 8000
```

**macOS/Linux:**
```bash
cd ~/Mudhravision/frontend
python -m http.server 8000
```

**Expected output:**
```
Serving HTTP on 0.0.0.0 port 8000
```

**✅ If you see this, frontend is ready!**

#### Open Browser:
- Go to: `http://localhost:8000`
- You should see the MudhraVision dashboard

**🎉 You're running MudhraVision!**

---

### Option B: Manual Installation (Advanced)

If setup scripts don't work, follow these steps:

**1. Create virtual environment:**
```bash
python -m venv venv
```

**2. Activate it:**
- Windows: `venv\Scripts\activate.bat`
- Mac/Linux: `source venv/bin/activate`

**3. Install dependencies:**
```bash
cd backend
pip install -r requirements.txt
cd ..
```

**4. Start services:**
- Terminal 1: `python backend/app.py`
- Terminal 2: `cd frontend && python -m http.server 8000`

---

## 🎯 First Run Checklist

After opening `http://localhost:8000`, verify:

- [ ] **Page loads** with dark theme
- [ ] **Status shows "Connected"** (top right)
- [ ] **"Start Camera" button** is clickable
- [ ] **"Stop Camera" button** is grayed out
- [ ] **No red error messages** in console (F12)

---

## 🎮 Using MudhraVision

### 1. Grant Camera Permission
- Browser will ask for camera access
- Click **"Allow"** to proceed

### 2. Start Camera
- Click **"Start Camera"** button
- Your webcam feed should appear on left panel

### 3. Practice a Pose
- Stand in front of camera
- Try the Araimandi position (half-sit)
- Or raise arms straight up
- Or any dance pose

### 4. Watch the Dashboard
- **Right panel** shows real-time metrics:
  - Accuracy percentage (top)
  - Joint angles in degrees
  - Posture analysis
  - What corrections are needed

### 5. Improve Your Posture
- Follow the correction suggestions
- Watch accuracy percentage increase
- Aim for 90%+ accuracy

### 6. Stop When Done
- Click **"Stop Camera"** button
- Webcam will turn off

---

## 🐛 Troubleshooting Quick Fixes

### "Cannot connect to backend"
**Problem**: Dashboard shows "Disconnected"
**Solution**:
1. Check if Terminal 1 is still running (backend server)
2. If not, start it: `python backend/app.py`
3. Refresh browser (F5)

### "Camera is blocked"
**Problem**: "Camera Error" message appears
**Solution**:
1. Check browser permissions
   - Chrome: Settings → Privacy → Camera
   - Firefox: Preferences → Privacy → Permissions
2. Click "Allow" for `localhost:8000`
3. Close other apps using camera
4. Restart browser
5. Try again

### "Cannot find module 'mediapipe'"
**Problem**: Error in backend terminal
**Solution**:
1. Make sure virtual environment is activated
2. Run: `pip install -r backend/requirements.txt`
3. Restart backend server

### "Pose model not found"
**Problem**: Backend won't start or says model missing
**Solution**:
1. Download `pose_landmarker_full.task`
2. Place it in `backend/` folder
3. Restart backend

### "Port already in use"
**Problem**: Error about port 5000 or 8000
**Solution**:
1. Close other terminals
2. Check for other Python processes
3. Use different ports (advanced)

---

## 📱 Testing the Application

### Test Case 1: Connection
1. Open browser console (F12)
2. Check for any red errors
3. Verify "Connected" status

### Test Case 2: Camera
1. Click "Start Camera"
2. Verify video appears
3. Move around - video should follow

### Test Case 3: Pose Detection
1. Stand in Araimandi position (half-sit)
2. Look at left panel - skeleton should overlay
3. Check right panel - accuracy % should update
4. Values should change as you move

### Test Case 4: Real-time Updates
1. Change your posture
2. Dashboard should update within 1 second
3. Try different angles and positions

---

## 🎓 Understanding the Dashboard

### Left Panel (Video)
- **Shows**: Your webcam feed
- **Overlay**: Skeletal structure of your body
- **Purpose**: Visual feedback of detected pose

### Right Panel (Metrics)

#### Top Card: Accuracy Score
- **What it is**: Overall posture alignment (0-100%)
- **Target**: 90%+ for perfect alignment
- **Status text**: "Perfect Alignment!" (green), "Good Posture" (blue), or "Needs Correction" (red)

#### Angle Metrics
- **Shows**: Individual joint angles in degrees
- **Example**: "Left Knee: 115°"
- **Purpose**: Track specific joint alignment

#### Posture Analysis
- **Shows**: Each detected posture with accuracy
- **Formula**: How close your angle is to the baseline
- **Example**: "Araimandi: 95% (112° vs 115° target)"

#### Corrections Needed
- **Shows**: What needs adjustment
- **Color**: Orange/red for items that need work
- **Example**: "Adjust right knee: current 125°, target 115°"

---

## 🎯 Classical Dance Postures Reference

### Araimandi (Half-Sit)
- **Body Position**: Knees bent, half-sitting
- **Target Knee Angle**: 110-120°
- **How to**: Bend knees like you're sitting in a chair

### Arm Extension
- **Body Position**: Arms fully extended
- **Target Elbow Angle**: ~175°
- **How to**: Stretch arm out straight

### Back Bend
- **Body Position**: Arch your back backward
- **Target Spine Angle**: ~160°
- **How to**: Lean backward carefully

### Head Tilt
- **Body Position**: Tilt head to one side
- **Target Angle**: ~45°
- **How to**: Tilt head toward shoulder

---

## 📊 Performance Expectations

- **Analysis Speed**: Updates every 500ms (0.5 seconds)
- **Accuracy**: ±5-10° variance in measurements
- **Frame Rate**: 30 FPS+ (depends on computer)
- **CPU Usage**: 20-40% (backend)
- **Memory**: 300-500MB total

---

## 🔄 Restarting the Application

### If something freezes:

1. **Stop Frontend**: Press Ctrl+C in Terminal 2
2. **Stop Backend**: Press Ctrl+C in Terminal 1
3. **Close Browser**: Close the tab
4. **Wait**: 2-3 seconds
5. **Restart**:
   - Start backend again: `python backend/app.py`
   - Start frontend again: `python -m http.server 8000`
   - Open browser: `http://localhost:8000`

---

## 📚 Next Steps

After successfully launching:

1. **Read**: [README.md](README.md) for full features
2. **Learn**: [QUICK_REFERENCE.md](QUICK_REFERENCE.md) for keyboard shortcuts
3. **Develop**: [DEVELOPMENT.md](DEVELOPMENT.md) to extend features
4. **Configure**: [INSTALLATION.md](INSTALLATION.md) for advanced setup

---

## 🆘 Still Having Issues?

### Checklist:
- [ ] Python is installed (`python --version`)
- [ ] Webcam works in other apps
- [ ] Model file is in `backend/` folder
- [ ] Both terminals show "running" messages
- [ ] Browser can reach `http://localhost:8000`

### Check Error Messages:
- **Browser Console**: Press F12, go to Console tab
- **Backend Logs**: Read what appears in Terminal 1
- **Frontend Logs**: Read what appears in Terminal 2

### Still stuck?
- Review INSTALLATION.md for detailed steps
- Check DEVELOPMENT.md for configuration options
- Verify all files exist in project folders

---

## ✅ Success Indicators

You'll know everything is working when:

1. ✅ Page loads at `http://localhost:8000`
2. ✅ Connection status shows "Connected"
3. ✅ Camera starts with one click
4. ✅ Accuracy % updates in real-time
5. ✅ Correction messages appear
6. ✅ No red errors in browser console

---

## 🎭 Congratulations!

You now have **MudhraVision** running! 🎉

- 🚀 Start camera and practice dance poses
- 📊 Monitor real-time accuracy feedback
- 💡 Use corrections to improve alignment
- 📝 Share feedback to help us improve

---

## 📞 Quick Reference

| What You Need | Command | Where |
|---------------|---------|-------|
| Start Backend | `python backend/app.py` | Terminal 1 |
| Start Frontend | `python -m http.server 8000` | Terminal 2 (in frontend/) |
| Open App | `http://localhost:8000` | Any browser |
| Stop Server | Ctrl+C | In terminal |
| Model File | Download link | backend/ folder |

---

## 📅 Time Tracker

| Step | Time | Status |
|------|------|--------|
| Requirements check | 1 min | ⏱️ |
| Download model | 3 min | ⏱️ |
| Run setup | 5 min | ⏱️ |
| Start backend | 1 min | ⏱️ |
| Start frontend | 1 min | ⏱️ |
| **Total** | **~10 min** | ✅ |

---

**Version**: 1.0.0  
**Last Updated**: May 28, 2026  
**Status**: 🟢 Ready to Use

🎭 **Enjoy MudhraVision!**

---

*Next: Open [QUICK_REFERENCE.md](QUICK_REFERENCE.md) for ongoing help*
