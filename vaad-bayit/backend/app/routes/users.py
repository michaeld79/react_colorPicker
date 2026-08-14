import secrets
import string

from flask import Blueprint, jsonify, request
from flask_login import current_user, login_required

from app.extensions import db
from app.models.user import ROLE_ADMIN, ROLE_RESIDENT, User
from app.utils.decorators import role_required

users_bp = Blueprint("users", __name__)

DEFAULT_INITIAL_PASSWORD = "12345678"


def _generate_temp_password(length=10):
    alphabet = string.ascii_letters + string.digits
    return "".join(secrets.choice(alphabet) for _ in range(length))


@users_bp.get("")
@role_required(ROLE_ADMIN)
def list_users():
    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify([u.to_dict() for u in users])


@users_bp.post("")
@role_required(ROLE_ADMIN)
def create_user():
    data = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()
    full_name = (data.get("full_name") or "").strip()

    if not email or not full_name:
        return jsonify({"error": "Bad Request", "message": "יש למלא אימייל ושם מלא"}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"error": "Bad Request", "message": "כבר קיים משתמש עם אימייל זה"}), 400

    user = User(
        email=email,
        full_name=full_name,
        phone=data.get("phone"),
        floor=data.get("floor"),
        apartment_number=data.get("apartment_number"),
        role=data.get("role") if data.get("role") in (ROLE_ADMIN, ROLE_RESIDENT) else ROLE_RESIDENT,
        must_change_password=True,
    )
    user.set_password(DEFAULT_INITIAL_PASSWORD)
    db.session.add(user)
    db.session.commit()
    return jsonify(user.to_dict()), 201


@users_bp.put("/me/password")
@login_required
def change_own_password():
    data = request.get_json(silent=True) or {}
    current_password = data.get("current_password") or ""
    new_password = data.get("new_password") or ""
    confirm_password = data.get("confirm_password") or ""

    if not current_user.check_password(current_password):
        return jsonify({"error": "Bad Request", "message": "הסיסמה הנוכחית שגויה"}), 400
    if len(new_password) < 6:
        return jsonify({"error": "Bad Request", "message": "הסיסמה חייבת להכיל לפחות 6 תווים"}), 400
    if new_password != confirm_password:
        return jsonify({"error": "Bad Request", "message": "הסיסמאות אינן תואמות"}), 400

    current_user.set_password(new_password)
    current_user.must_change_password = False
    db.session.commit()
    return jsonify(current_user.to_dict())


@users_bp.put("/<int:user_id>")
@role_required(ROLE_ADMIN)
def update_user(user_id):
    user = User.query.get_or_404(user_id)
    data = request.get_json(silent=True) or {}

    for field in ("full_name", "phone", "floor", "apartment_number"):
        if field in data:
            setattr(user, field, data[field])

    if "role" in data and data["role"] in (ROLE_ADMIN, ROLE_RESIDENT):
        user.role = data["role"]

    db.session.commit()
    return jsonify(user.to_dict())


@users_bp.put("/<int:user_id>/block")
@role_required(ROLE_ADMIN)
def toggle_block_user(user_id):
    user = User.query.get_or_404(user_id)
    if user.id == current_user.id:
        return jsonify({"error": "Bad Request", "message": "לא ניתן לחסום את המשתמש שלך"}), 400

    data = request.get_json(silent=True) or {}
    user.is_active = bool(data["is_active"]) if "is_active" in data else not user.is_active
    db.session.commit()
    return jsonify(user.to_dict())


@users_bp.post("/<int:user_id>/reset-password")
@role_required(ROLE_ADMIN)
def reset_password(user_id):
    user = User.query.get_or_404(user_id)
    temp_password = _generate_temp_password()
    user.set_password(temp_password)
    user.must_change_password = True
    db.session.commit()
    return jsonify({"user": user.to_dict(), "temporary_password": temp_password})
