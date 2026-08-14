import os
from datetime import datetime

from flask import Blueprint, current_app, jsonify, request, send_from_directory
from flask_login import current_user, login_required

from app.extensions import db
from app.models.meeting_summary import MeetingSummary, MeetingSummaryAttachment
from app.models.user import ROLE_ADMIN
from app.utils.decorators import role_required
from app.utils.file_upload import InvalidFileError, save_upload

meeting_summaries_bp = Blueprint("meeting_summaries", __name__)

ALLOWED_EXTENSIONS = {"pdf"}


@meeting_summaries_bp.get("")
@login_required
def list_meeting_summaries():
    summaries = MeetingSummary.query.order_by(MeetingSummary.meeting_date.desc()).all()
    return jsonify([s.to_dict(include_attachments=False) for s in summaries])


@meeting_summaries_bp.get("/<int:summary_id>")
@login_required
def get_meeting_summary(summary_id):
    summary = MeetingSummary.query.get_or_404(summary_id)
    return jsonify(summary.to_dict())


@meeting_summaries_bp.post("")
@role_required(ROLE_ADMIN)
def create_meeting_summary():
    title = (request.form.get("title") or "").strip()
    body = (request.form.get("body") or "").strip()
    meeting_date_raw = request.form.get("meeting_date") or ""

    if not title or not body or not meeting_date_raw:
        return jsonify({"error": "Bad Request", "message": "יש למלא כותרת, תוכן ותאריך אסיפה"}), 400

    try:
        meeting_date = datetime.strptime(meeting_date_raw, "%Y-%m-%d").date()
    except ValueError:
        return jsonify({"error": "Bad Request", "message": "פורמט תאריך לא תקין"}), 400

    summary = MeetingSummary(
        title=title, body=body, meeting_date=meeting_date, created_by=current_user.id
    )
    db.session.add(summary)
    db.session.flush()

    for file_storage in request.files.getlist("files"):
        try:
            saved = save_upload(file_storage, "meeting_summaries", ALLOWED_EXTENSIONS)
        except InvalidFileError as exc:
            db.session.rollback()
            return jsonify({"error": "Bad Request", "message": str(exc)}), 400
        db.session.add(
            MeetingSummaryAttachment(meeting_summary_id=summary.id, **saved)
        )

    db.session.commit()
    return jsonify(summary.to_dict()), 201


@meeting_summaries_bp.put("/<int:summary_id>")
@role_required(ROLE_ADMIN)
def update_meeting_summary(summary_id):
    summary = MeetingSummary.query.get_or_404(summary_id)

    title = request.form.get("title")
    body = request.form.get("body")
    meeting_date_raw = request.form.get("meeting_date")

    if title:
        summary.title = title.strip()
    if body:
        summary.body = body.strip()
    if meeting_date_raw:
        try:
            summary.meeting_date = datetime.strptime(meeting_date_raw, "%Y-%m-%d").date()
        except ValueError:
            return jsonify({"error": "Bad Request", "message": "פורמט תאריך לא תקין"}), 400

    for file_storage in request.files.getlist("files"):
        try:
            saved = save_upload(file_storage, "meeting_summaries", ALLOWED_EXTENSIONS)
        except InvalidFileError as exc:
            db.session.rollback()
            return jsonify({"error": "Bad Request", "message": str(exc)}), 400
        db.session.add(
            MeetingSummaryAttachment(meeting_summary_id=summary.id, **saved)
        )

    db.session.commit()
    return jsonify(summary.to_dict())


@meeting_summaries_bp.delete("/<int:summary_id>")
@role_required(ROLE_ADMIN)
def delete_meeting_summary(summary_id):
    summary = MeetingSummary.query.get_or_404(summary_id)
    for attachment in summary.attachments:
        if os.path.exists(attachment.file_path):
            os.remove(attachment.file_path)
    db.session.delete(summary)
    db.session.commit()
    return "", 204


@meeting_summaries_bp.get("/<int:summary_id>/attachments/<int:attachment_id>/download")
@login_required
def download_attachment(summary_id, attachment_id):
    attachment = MeetingSummaryAttachment.query.filter_by(
        id=attachment_id, meeting_summary_id=summary_id
    ).first_or_404()
    directory = os.path.join(current_app.config["UPLOAD_FOLDER"], "meeting_summaries")
    return send_from_directory(
        directory, attachment.stored_filename, download_name=attachment.original_filename
    )
