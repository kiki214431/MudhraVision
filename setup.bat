@echo off
REM MudhraVision Setup Script for Windows
REM This script sets up both backend and frontend

echo.
echo ========================================
echo MudhraVision Setup Script
echo AI-Driven Pose Correction for Classical Dancers
echo ========================================
echo.

REM Check Python installation
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://www.python.org/
    pause
    exit /b 1
)

REM Create virtual environment
echo Creating Python virtual environment...
python -m venv venv
if errorlevel 1 (
    echo ERROR: Failed to create virtual environment
    pause
    exit /b 1
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Install backend dependencies
echo.
echo Installing backend dependencies...
cd backend
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)
cd ..

REM Copy environment template
if not exist .env (
    echo Copying environment configuration...
    copy .env.example .env
)

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Download MediaPipe model:
echo    - Visit: https://developers.google.com/mediapipe/solutions/vision/pose_landmarker
echo    - Download "pose_landmarker_full.task"
echo    - Place in: backend\ directory
echo.
echo 2. Start the backend server:
echo    python backend\app.py
echo.
echo 3. In another terminal, start the frontend:
echo    cd frontend
echo    python -m http.server 8000
echo    (or use: npx http-server)
echo.
echo 4. Open browser:
echo    http://localhost:8000
echo.
echo ========================================
echo.
pause
