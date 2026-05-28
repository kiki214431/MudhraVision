# MudhraVision Development Guide

## Development Setup

### Install Development Dependencies

```bash
# Activate virtual environment first
source venv/bin/activate  # macOS/Linux
# or
venv\Scripts\activate.bat  # Windows

# Install development dependencies
pip install -r backend/requirements-dev.txt
```

## Code Structure

### Backend Structure
```
backend/
├── app.py                    # Main Flask application
├── requirements.txt          # Production dependencies
├── requirements-dev.txt      # Development dependencies
└── pose_landmarker_full.task # MediaPipe model (download separately)
```

### Frontend Structure
```
frontend/
├── index.html               # Main HTML page
├── styles.css              # Glassmorphism styling
├── main.js                 # Real-time analysis logic
└── package.json            # Frontend dependencies
```

## Key Development Areas

### 1. Backend: Adding New Postures

Edit `backend/app.py`:

```python
# Add baseline angle
BASELINE_ANGLES = {
    'new_posture': {'target': 120, 'tolerance': 10},
    # ... existing postures
}

# Add calculation in analyze_pose() function
if len(landmarks) > 20:
    point_a = (landmarks[XX].x, landmarks[XX].y)
    point_b = (landmarks[YY].x, landmarks[YY].y)
    point_c = (landmarks[ZZ].x, landmarks[ZZ].y)
    
    angle = calculate_angle(point_a, point_b, point_c)
    analysis['angles']['new_angle'] = angle
    # ... rest of calculation
```

### 2. Frontend: Adding UI Elements

Edit `frontend/index.html`:

```html
<!-- Add new card in right panel -->
<div class="telemetry-card">
    <div class="card-title">New Metric</div>
    <!-- Your HTML here -->
</div>
```

Edit `frontend/styles.css`:

```css
/* Add styling for new elements */
.new-element {
    background: var(--glass-bg);
    /* ... more styles */
}
```

Edit `frontend/main.js`:

```javascript
// Add update function
function updateNewMetric(data) {
    const element = document.getElementById('newMetric');
    element.textContent = data.value;
    // ... update logic
}

// Call in updateDashboard()
updateNewMetric(analysis.new_data);
```

### 3. API Endpoint Development

Add new endpoint in `backend/app.py`:

```python
@app.route('/new-endpoint', methods=['POST', 'GET'])
def new_endpoint():
    """
    Description of what this endpoint does
    """
    try:
        data = request.get_json()
        # Process data
        return jsonify({
            'status': 'success',
            'data': processed_data
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500
```

Call from frontend in `frontend/main.js`:

```javascript
async function callNewEndpoint(data) {
    try {
        const response = await fetch(`${API_BASE_URL}/new-endpoint`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        if (response.ok) {
            const result = await response.json();
            // Handle result
        }
    } catch (error) {
        console.error('Error:', error);
    }
}
```

## Testing

### Run Tests

```bash
pytest backend/
```

### Run with Coverage

```bash
pytest --cov=backend backend/
```

### Run Specific Test

```bash
pytest backend/test_pose_analysis.py::test_angle_calculation
```

## Code Quality

### Format Code with Black

```bash
black backend/
```

### Sort Imports

```bash
isort backend/
```

### Lint Code

```bash
flake8 backend/
pylint backend/app.py
```

### Type Check

```bash
mypy backend/app.py
```

## Performance Profiling

### Profile Backend

```bash
python -m cProfile -s cumulative backend/app.py
```

### Using py-spy

```bash
py-spy record -o profile.svg python backend/app.py
```

## Debugging

### Enable Flask Debug Mode

```python
# In app.py
app.run(debug=True)  # Already enabled in development
```

### Debug in Browser

1. Open Developer Tools: F12
2. Go to Console tab
3. Check for error messages
4. Use `console.log()` in JavaScript

### Debug Python

```python
# Add breakpoint
import pdb
pdb.set_trace()

# Or use IPython
from ipdb import set_trace
set_trace()
```

## Common Development Tasks

### Add New Dependency

```bash
# Install
pip install package-name

# Update requirements.txt
pip freeze > backend/requirements.txt
```

### Update UI Colors

Edit `:root` in `frontend/styles.css`:

```css
:root {
    --neon-teal: #00f0ff;      /* Change these */
    --neon-red: #ff0055;
    /* ... other colors */
}
```

### Change Analysis Frequency

Edit `frontend/main.js`:

```javascript
const ANALYSIS_INTERVAL_MS = 500;  // Milliseconds between analyses
```

### Modify Baseline Angles

Edit `backend/app.py`:

```python
BASELINE_ANGLES = {
    'posture_name': {'target': 120, 'tolerance': 10},
}
```

## Git Workflow

### Create Feature Branch

```bash
git checkout -b feature/new-feature
```

### Commit Changes

```bash
git add .
git commit -m "Description of changes"
```

### Push to Remote

```bash
git push origin feature/new-feature
```

### Create Pull Request

- Go to repository on GitHub/GitLab
- Create PR from your feature branch to main

## Documentation

### Update README

Edit `README.md`:
- Keep it concise
- Use clear section headers
- Include code examples

### Add Code Comments

```python
def calculate_angle(point_a, point_b, point_c):
    """
    Calculate angle between three points using trigonometry.
    
    Args:
        point_a: (x, y) tuple for first point
        point_b: (x, y) tuple for vertex (angle point)
        point_c: (x, y) tuple for third point
    
    Returns:
        float: Angle in degrees
    """
    # Implementation...
```

## Environment Variables

### Development `.env`

```
FLASK_ENV=development
FLASK_DEBUG=True
API_BASE_URL=http://localhost:5000
```

### Production `.env`

```
FLASK_ENV=production
FLASK_DEBUG=False
API_BASE_URL=https://api.example.com
```

## Deployment Checklist

- [ ] All tests passing
- [ ] No console errors
- [ ] Code formatted with Black
- [ ] Linting passes (flake8)
- [ ] Type checking passes (mypy)
- [ ] Documentation updated
- [ ] Environment variables set
- [ ] Database migrations run (if applicable)
- [ ] Security review completed

## Resources

- **MediaPipe Docs**: https://developers.google.com/mediapipe
- **Flask Docs**: https://flask.palletsprojects.com/
- **CSS Glassmorphism**: https://glassmorphism.com/
- **JavaScript Async**: https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Asynchronous

## Getting Help

1. Check existing issues/PRs
2. Review error messages and logs
3. Search Stack Overflow
4. Ask team members
5. Create detailed bug report if needed

---

Happy coding! 🎭
