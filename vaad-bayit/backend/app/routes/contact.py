from flask import Blueprint, jsonify, request
from flask_login import current_user, login_required

from app.extensions import db
from app.models.contact_message import ContactMessage
from app.models.user import ROLE_ADMIN
from app.utils.decorators import role_required

contact_bp = Blueprint("contact", __name__)


@contact_bp.post("")
@login_required
def send_message():
    data = request.get_json(silent=True) or {}
    body = (data.get("body") or "").strip()
    if not body:
        return jsonify({"error": "Bad Request", "message": "יש להזין תוכן הודעה"}), 400

    message = ContactMessage(
        sender_id=current_user.id,
        subject=(data.get("subject") or "").strip() or None,
        body=body,
    )
    db.session.add(message)
    db.session.commit()
    return jsonify(message.to_dict()), 201


@contact_bp.get("")
@role_required(ROLE_ADMIN)
def list_messages():
    query = ContactMessage.query
    if request.args.get("unread") == "true":
        query = query.filter_by(is_read=False)
    messages = query.order_by(ContactMessage.created_at.desc()).all()
    return jsonify([m.to_dict() for m in messages])


@contact_bp.put("/<int:message_id>/read")
@role_required(ROLE_ADMIN)
def mark_read(message_id):
    message = ContactMessage.query.get_or_404(message_id)
    message.is_read = True
    db.session.commit()
    return jsonify(message.to_dict())
