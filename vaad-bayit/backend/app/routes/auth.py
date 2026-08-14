from flask import Blueprint, jsonify, request
from flask_login import current_user, login_required, login_user, logout_user
from flask_wtf.csrf import generate_csrf

from app.extensions import db
from app.models.user import User

auth_bp = Blueprint("auth", __name__)


@auth_bp.get("/csrf-token")
def csrf_token():
    return jsonify({"csrf_token": generate_csrf()})


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({"error": "Unauthorized", "message": "אימייל או סיסמה שגויים"}), 401

    if not user.is_active:
        return jsonify({"error": "Forbidden", "message": "המשתמש חסום, יש לפנות לוועד הבית"}), 403

    login_user(user)
    return jsonify(user.to_dict())


@auth_bp.post("/logout")
@login_required
def logout():
    logout_user()
    return jsonify({"message": "התנתקת בהצלחה"})


@auth_bp.get("/me")
@login_required
def me():
    return jsonify(current_user.to_dict())


@auth_bp.put("/change-password")
@login_required
def change_password():
    data = request.get_json(silent=True) or {}
    new_password = data.get("new_password") or ""
    confirm_password = data.get("confirm_password") or ""

    if len(new_password) < 6:
        return jsonify({"error": "Bad Request", "message": "הסיסמה חייבת להכיל לפחות 6 תווים"}), 400
    if new_password != confirm_password:
        return jsonify({"error": "Bad Request", "message": "הסיסמאות אינן תואמות"}), 400

    current_user.set_password(new_password)
    current_user.must_change_password = False
    db.session.commit()
    return jsonify(current_user.to_dict())
