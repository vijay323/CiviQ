from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask import send_from_directory
from werkzeug.utils import secure_filename
from math import radians, sin, cos, sqrt, atan2
from functools import wraps
from datetime import datetime, timedelta
import jwt
import os

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads")

if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///civicq.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER
app.config["SECRET_KEY"] = "civiceye_super_secret_key"

db = SQLAlchemy(app)

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100))
    email = db.Column(db.String(100), unique=True)
    password = db.Column(db.String(100))
    role = db.Column(db.String(20), default="user")

class Complaint(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(100), nullable=False)
    severity = db.Column(db.String(50), nullable=False)
    latitude = db.Column(db.String(50), nullable=False)
    longitude = db.Column(db.String(50), nullable=False)
    image = db.Column(db.String(200), nullable=True)
    status = db.Column(db.String(50), default="Submitted")
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=True)

def admin_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization")

        if not auth_header:
            return jsonify({"message": "Token missing"}), 401

        try:
            token = auth_header.split(" ")[1]
            data = jwt.decode(token, app.config["SECRET_KEY"], algorithms=["HS256"])

            if data.get("role") != "admin":
                return jsonify({"message": "Admin access required"}), 403

        except jwt.ExpiredSignatureError:
            return jsonify({"message": "Token expired"}), 401
        except Exception:
            return jsonify({"message": "Invalid token"}), 401

        return f(*args, **kwargs)

    return decorated

def haversine(lat1, lon1, lat2, lon2):
    R = 6371000
    dlat = radians(lat2 - lat1)
    dlon = radians(lon2 - lon1)

    a = sin(dlat / 2) ** 2 + cos(radians(lat1)) * cos(radians(lat2)) * sin(dlon / 2) ** 2
    c = 2 * atan2(sqrt(a), sqrt(1 - a))

    return R * c

def detect_category_severity(title, description):
    text = f"{title} {description}".lower()

    category = "Other"
    severity = "Medium"

    if "pothole" in text or "road" in text or "crack" in text:
        category = "Pothole"
    elif "garbage" in text or "trash" in text or "waste" in text or "dustbin" in text:
        category = "Garbage"
    elif "streetlight" in text or "light" in text or "lamp" in text:
        category = "Streetlight"
    elif "drain" in text or "sewage" in text or "waterlogging" in text:
        category = "Drainage"

    if any(word in text for word in ["huge", "major", "danger", "accident", "critical", "severe"]):
        severity = "High"
    elif any(word in text for word in ["small", "minor", "little", "low"]):
        severity = "Low"

    return category, severity

@app.route("/")
def home():
    return jsonify({"message": "CivicQ backend running"})

@app.route("/register", methods=["POST"])
def register():
    data = request.json

    existing_user = User.query.filter_by(email=data["email"]).first()
    if existing_user:
        return jsonify({"message": "Email already exists"}), 400

    user = User(
        name=data["name"],
        email=data["email"],
        password=data["password"]
    )
    db.session.add(user)
    db.session.commit()

    return jsonify({"message": "User registered successfully"})

@app.route("/login", methods=["POST"])
def login():
    data = request.json
    user = User.query.filter_by(email=data["email"], password=data["password"]).first()

    if not user:
        return jsonify({"message": "Invalid credentials"}), 401

    token = jwt.encode(
        {
            "id": user.id,
            "email": user.email,
            "role": user.role,
            "exp": datetime.utcnow() + timedelta(days=1)
        },
        app.config["SECRET_KEY"],
        algorithm="HS256"
    )

    return jsonify({
        "message": "Login successful",
        "token": token,
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "role": user.role
        }
    }), 200

@app.route("/report", methods=["POST"])
def report_issue():
    title = request.form.get("title")
    description = request.form.get("description")
    predicted_category, predicted_severity = detect_category_severity(title, description)
    latitude = request.form.get("latitude")
    longitude = request.form.get("longitude")
    user_id = request.form.get("user_id")

    image_file = request.files.get("image")
    image_name = None

    if not title or not description:
        return jsonify({"message": "Title and description are required"}), 400

    if not latitude or not longitude:
        return jsonify({"message": "Location is required"}), 400

    try:
        new_lat = float(latitude)
        new_lon = float(longitude)
    except ValueError:
        return jsonify({"message": "Invalid location data"}), 400

    existing_complaints = Complaint.query.all()

    for c in existing_complaints:
        try:
            old_lat = float(c.latitude)
            old_lon = float(c.longitude)
        except:
            continue

        distance = haversine(new_lat, new_lon, old_lat, old_lon)

        if distance <= 50:
            return jsonify({"message": "Similar complaint already reported nearby"}), 400

    if image_file and image_file.filename:
        image_name = secure_filename(image_file.filename)
        image_path = os.path.join(app.config["UPLOAD_FOLDER"], image_name)
        image_file.save(image_path)

    complaint = Complaint(
        title=title,
        description=description,
        category=predicted_category,
        severity=predicted_severity,
        latitude=latitude,
        longitude=longitude,
        image=image_name,
        user_id=user_id
    )

    db.session.add(complaint)
    db.session.commit()

    return jsonify({"message": "Complaint submitted successfully"})

@app.route("/complaints", methods=["GET"])
def get_complaints():
    complaints = Complaint.query.all()
    result = []

    for c in complaints:
        result.append({
            "id": c.id,
            "title": c.title,
            "description": c.description,
            "category": c.category,
            "severity": c.severity,
            "latitude": c.latitude,
            "longitude": c.longitude,
            "image": c.image,
            "status": c.status
        })

    return jsonify(result)

@app.route("/uploads/<filename>")
def uploaded_file(filename):
    return send_from_directory(app.config["UPLOAD_FOLDER"], filename)

@app.route("/complaints/<int:complaint_id>/status", methods=["PUT"])
@admin_required
def update_complaint_status(complaint_id):
    data = request.get_json(silent=True) or {}
    status = data.get("status")
    allowed_statuses = ["Submitted", "Verified", "Assigned", "Resolved"]

    if status not in allowed_statuses:
        return jsonify({"message": "Invalid status"}), 400

    complaint = Complaint.query.get(complaint_id)
    if not complaint:
        return jsonify({"message": "Complaint not found"}), 404

    complaint.status = status
    db.session.commit()

    return jsonify({"message": "Status updated successfully"})

@app.route("/my-complaints/<int:user_id>", methods=["GET"])
def get_my_complaints(user_id):
    complaints = Complaint.query.filter_by(user_id=user_id).all()
    result = []

    for c in complaints:
        result.append({
            "id": c.id,
            "title": c.title,
            "description": c.description,
            "category": c.category,
            "severity": c.severity,
            "latitude": c.latitude,
            "longitude": c.longitude,
            "image": c.image,
            "status": c.status,
            "user_id": c.user_id
        })

    return jsonify(result)

@app.route("/create-admin")
def create_admin():
    existing_admin = User.query.filter_by(email="admin@gmail.com").first()
    if existing_admin:
        return jsonify({"message": "Admin already exists"})

    admin = User(
        name="Admin",
        email="admin@gmail.com",
        password="1234",
        role="admin"
    )
    db.session.add(admin)
    db.session.commit()

    return jsonify({"message": "Admin created successfully"})

if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    app.run(debug=True)