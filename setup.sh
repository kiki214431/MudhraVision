#!/bin/bash
# MudhraVision Setup Script for macOS/Linux
# This script sets up both backend and frontend

echo ""
echo "========================================"
echo "MudhraVision Setup Script"
echo "AI-Driven Pose Correction for Classical Dancers"
echo "========================================"
echo ""

# Check Python installation
if ! command -v python3 &> /dev/null; then
    echo "ERROR: Python 3 is not installed"
    echo "Please install Python 3.8+ from https://www.python.org/"
    exit 1
fi

# Create virtual environment
echo "Creating Python virtual environment..."
python3 -m venv venv
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to create virtual environment"
    exit 1
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install backend dependencies
echo ""
echo "Installing backend dependencies..."
cd backend
pip install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install backend dependencies"
    exit 1
fi
cd ..

# Copy environment template
if [ ! -f .env ]; then
    echo "Copying environment configuration..."
    cp .env.example .env
fi

echo ""
echo "========================================"
echo "Setup Complete!"
echo "========================================"
echo ""
echo "Next steps:"
echo "1. Download MediaPipe model:"
echo "   - Visit: https://developers.google.com/mediapipe/solutions/vision/pose_landmarker"
echo "   - Download 'pose_landmarker_full.task'"
echo "   - Place in: backend/ directory"
echo ""
echo "2. Start the backend server:"
echo "   python backend/app.py"
echo ""
echo "3. In another terminal, start the frontend:"
echo "   cd frontend"
echo "   python -m http.server 8000"
echo "   (or use: npx http-server)"
echo ""
echo "4. Open browser:"
echo "   http://localhost:8000"
echo ""
echo "========================================"
echo ""
