from datetime import datetime

from flask_login import current_user
from flask import Blueprint, jsonify, request

from app.extensions import db
from app.models.announcement import Announcement
from app.models.user import ROLE_ADMIN
from app.utils.decorators import role_required

announcements_bp = Blueprint("announcements", __name__)


@announcements_bp.get("")
def list_announcements():
    announcements = Announcement.query.order_by(Announcement.created_at.desc()).all()
    return jsonify([a.to_dict() for a in announcements])


@announcements_bp.post("")
@role_required(ROLE_ADMIN)
def create_announcement():
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    body = (data.get("body") or "").strip()

    if not title or not body:
        return jsonify({"error": "Bad Request", "message": "יש למלא כותרת ותוכן"}), 400

    announcement = Announcement(title=title, body=body, created_by=current_user.id)
    db.session.add(announcement)
    db.session.commit()
    return jsonify(announcement.to_dict()), 201


@announcements_bp.put("/<int:announcement_id>")
@role_required(ROLE_ADMIN)
def update_announcement(announcement_id):
    announcement = Announcement.query.get_or_404(announcement_id)
    data = request.get_json(silent=True) or {}

    if "title" in data:
        announcement.title = data["title"].strip()
    if "body" in data:
        announcement.body = data["body"].strip()
    announcement.updated_at = datetime.utcnow()

    db.session.commit()
    return jsonify(announcement.to_dict())


@announcements_bp.delete("/<int:announcement_id>")
@role_required(ROLE_ADMIN)
def delete_announcement(announcement_id):
    announcement = Announcement.query.get_or_404(announcement_id)
    db.session.delete(announcement)
    db.session.commit()
    return "", 204
