"""
MudhraVision — AI-Driven Pose-Correction for Classical Dancers
Flask backend: MediaPipe Pose + joint-angle biomechanics engine
"""

from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import mediapipe as mp
import cv2
import numpy as np
import base64
import math

app = Flask(__name__)
CORS(app)

# ── MediaPipe initialisation ──────────────────────────────────────────────────
_mp_pose = mp.solutions.pose
pose_detector = _mp_pose.Pose(
    static_image_mode=False,
    model_complexity=2,
    smooth_landmarks=True,
    enable_segmentation=False,
    min_detection_confidence=0.5,
    min_tracking_confidence=0.5,
)
LM = _mp_pose.PoseLandmark   # enum alias for cleaner code below

# ── Posture baselines ─────────────────────────────────────────────────────────
# Each joint entry: target angle (°), tolerance (°), score weight
POSTURES = {
    "araimandi": {
        "label": "Araimandi · அரைமண்டி",
        "desc":  "Half-sit — knees bent ~115°, back upright",
        "joints": {
            "left_knee":     {"target": 115, "tol": 10, "w": 3.0},
            "right_knee":    {"target": 115, "tol": 10, "w": 3.0},
            "left_hip":      {"target":  95, "tol": 15, "w": 2.0},
            "right_hip":     {"target":  95, "tol": 15, "w": 2.0},
            "left_elbow":    {"target": 120, "tol": 20, "w": 1.0},
            "right_elbow":   {"target": 120, "tol": 20, "w": 1.0},
        },
        # activated when average knee angle is in the half-sit range
        "trigger": lambda a: 85 <= _avg_knees(a) <= 150,
    },
    "muzhumandi": {
        "label": "Muzhumandi · முழுமண்டி",
        "desc":  "Full-sit — knees deeply bent ~70°",
        "joints": {
            "left_knee":   {"target": 70, "tol": 12, "w": 3.0},
            "right_knee":  {"target": 70, "tol": 12, "w": 3.0},
            "left_hip":    {"target": 70, "tol": 15, "w": 2.0},
            "right_hip":   {"target": 70, "tol": 15, "w": 2.0},
        },
        "trigger": lambda a: _avg_knees(a) < 85,
    },
    "samapadam": {
        "label": "Samapadam · சமபாதம்",
        "desc":  "Standing upright — knees extended ~175°",
        "joints": {
            "left_knee":      {"target": 175, "tol": 10, "w": 3.0},
            "right_knee":     {"target": 175, "tol": 10, "w": 3.0},
            "left_shoulder":  {"target":  55, "tol": 15, "w": 1.5},
            "right_shoulder": {"target":  55, "tol": 15, "w": 1.5},
        },
        "trigger": lambda a: _avg_knees(a) > 150,
    },
}

# Human-readable correction hints: (angle_too_large_msg, angle_too_small_msg)
_HINTS = {
    "left_knee":      ("Bend your left knee more — lower the half-sit",
                       "Raise up slightly — left knee is over-bent"),
    "right_knee":     ("Bend your right knee more — lower the half-sit",
                       "Raise up slightly — right knee is over-bent"),
    "left_hip":       ("Engage left hip — rotate outward and lower",
                       "Extend left hip back — avoid collapsing forward"),
    "right_hip":      ("Engage right hip — rotate outward and lower",
                       "Extend right hip back — avoid collapsing forward"),
    "left_elbow":     ("Bend left elbow inward toward the torso",
                       "Open left elbow outward — arm too tucked"),
    "right_elbow":    ("Bend right elbow inward toward the torso",
                       "Open right elbow outward — arm too tucked"),
    "left_shoulder":  ("Raise left arm — shoulder too low",
                       "Lower left arm — shoulder too elevated"),
    "right_shoulder": ("Raise right arm — shoulder too low",
                       "Lower right arm — shoulder too elevated"),
}


def _avg_knees(angles: dict) -> float:
    return (angles.get("left_knee", 180) + angles.get("right_knee", 180)) / 2


# ── Trigonometry core ─────────────────────────────────────────────────────────
def _v(lm, idx: LM) -> np.ndarray:
    """Return normalised (x, y, z) for a single landmark."""
    p = lm[idx]
    return np.array([p.x, p.y, p.z], dtype=np.float64)


def joint_angle(a: np.ndarray, b: np.ndarray, c: np.ndarray) -> float:
    """
    Angle at vertex B in the triangle A-B-C.

    Uses the dot-product identity:
        θ = arccos( (B→A · B→C) / (|B→A| · |B→C|) )

    Returns degrees rounded to two decimal places.
    """
    ba = a - b
    bc = c - b
    denom = np.linalg.norm(ba) * np.linalg.norm(bc)
    if denom < 1e-9:
        return 0.0
    cos_t = float(np.clip(np.dot(ba, bc) / denom, -1.0, 1.0))
    return round(math.degrees(math.acos(cos_t)), 2)


def extract_angles(lm) -> dict:
    """Compute all named joint angles from a MediaPipe landmark list."""
    return {
        # Upper limbs
        "left_elbow":     joint_angle(_v(lm, LM.LEFT_SHOULDER),  _v(lm, LM.LEFT_ELBOW),   _v(lm, LM.LEFT_WRIST)),
        "right_elbow":    joint_angle(_v(lm, LM.RIGHT_SHOULDER), _v(lm, LM.RIGHT_ELBOW),  _v(lm, LM.RIGHT_WRIST)),
        "left_shoulder":  joint_angle(_v(lm, LM.LEFT_ELBOW),     _v(lm, LM.LEFT_SHOULDER), _v(lm, LM.LEFT_HIP)),
        "right_shoulder": joint_angle(_v(lm, LM.RIGHT_ELBOW),    _v(lm, LM.RIGHT_SHOULDER), _v(lm, LM.RIGHT_HIP)),
        # Lower limbs
        "left_knee":      joint_angle(_v(lm, LM.LEFT_HIP),       _v(lm, LM.LEFT_KNEE),    _v(lm, LM.LEFT_ANKLE)),
        "right_knee":     joint_angle(_v(lm, LM.RIGHT_HIP),      _v(lm, LM.RIGHT_KNEE),   _v(lm, LM.RIGHT_ANKLE)),
        "left_hip":       joint_angle(_v(lm, LM.LEFT_SHOULDER),  _v(lm, LM.LEFT_HIP),     _v(lm, LM.LEFT_KNEE)),
        "right_hip":      joint_angle(_v(lm, LM.RIGHT_SHOULDER), _v(lm, LM.RIGHT_HIP),    _v(lm, LM.RIGHT_KNEE)),
        "left_ankle":     joint_angle(_v(lm, LM.LEFT_KNEE),      _v(lm, LM.LEFT_ANKLE),   _v(lm, LM.LEFT_FOOT_INDEX)),
        "right_ankle":    joint_angle(_v(lm, LM.RIGHT_KNEE),     _v(lm, LM.RIGHT_ANKLE),  _v(lm, LM.RIGHT_FOOT_INDEX)),
    }


# ── Posture scoring ───────────────────────────────────────────────────────────
def score_posture(angles: dict, posture_key: str) -> tuple:
    """
    Returns (overall_accuracy, joint_scores, corrections).

    Scoring model: linear decay from 100 % (0 deviation) to 0 % (3× tolerance).
    Weighted average across joints gives the headline accuracy.
    """
    cfg = POSTURES[posture_key]["joints"]
    joint_scores: dict  = {}
    corrections:  list  = []
    w_sum   = 0.0
    acc_sum = 0.0

    for name, spec in cfg.items():
        actual = angles.get(name)
        if actual is None:
            continue
        target, tol, w = spec["target"], spec["tol"], spec["w"]
        dev   = abs(actual - target)
        score = max(0.0, 100.0 * (1.0 - dev / (tol * 3.0)))

        joint_scores[name] = round(score, 1)
        w_sum   += w
        acc_sum += score * w

        if dev > tol:
            too_large = actual > target
            hint_idx  = 0 if too_large else 1
            hint      = _HINTS.get(name, ("Adjust joint", "Adjust joint"))[hint_idx]
            corrections.append({
                "joint":   name.replace("_", " ").title(),
                "current": actual,
                "target":  target,
                "dev":     round(dev, 1),
                "message": hint,
                "is_over": bool(too_large),
            })

    overall = round(acc_sum / w_sum, 1) if w_sum else 0.0
    # Sort corrections: worst deviation first
    corrections.sort(key=lambda c: c["dev"], reverse=True)
    return overall, joint_scores, corrections


# ── Flask routes ──────────────────────────────────────────────────────────────
@app.route("/")
def index():
    return render_template("index.html")


@app.route("/analyze", methods=["POST"])
def analyze():
    payload = request.get_json(silent=True)
    if not payload or "frame" not in payload:
        return jsonify({"error": "Missing 'frame' key in request body"}), 400

    # Decode base64 image (strip data-URL prefix if present)
    raw = payload["frame"]
    if "," in raw:
        raw = raw.split(",", 1)[1]

    try:
        img_bytes = base64.b64decode(raw)
        arr = np.frombuffer(img_bytes, np.uint8)
        bgr = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    except Exception as exc:
        return jsonify({"error": f"Image decode failed: {exc}"}), 400

    if bgr is None:
        return jsonify({"error": "cv2.imdecode returned None"}), 400

    # MediaPipe requires RGB
    rgb     = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    results = pose_detector.process(rgb)

    if not results.pose_landmarks:
        return jsonify({
            "detected": False,
            "message":  "No pose detected — step back or improve lighting.",
        })

    lm_list = results.pose_landmarks.landmark
    angles  = extract_angles(lm_list)

    # Identify the active posture by its trigger condition
    active = "samapadam"
    for key, posture in POSTURES.items():
        if posture["trigger"](angles):
            active = key
            break

    overall, joint_scores, corrections = score_posture(angles, active)

    # Normalised landmarks for frontend skeleton rendering
    landmarks = [
        {"x": round(lm.x, 4), "y": round(lm.y, 4),
         "z": round(lm.z, 4), "v": round(lm.visibility, 3)}
        for lm in lm_list
    ]

    return jsonify({
        "detected":         True,
        "posture_key":      active,
        "posture_label":    POSTURES[active]["label"],
        "posture_desc":     POSTURES[active]["desc"],
        "overall_accuracy": overall,
        "is_perfect":       overall >= 85,
        "joint_scores":     joint_scores,
        "angles":           angles,
        "corrections":      corrections,
        "landmarks":        landmarks,
    })


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
