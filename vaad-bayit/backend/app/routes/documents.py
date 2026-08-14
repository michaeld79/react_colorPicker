import os

from flask import Blueprint, current_app, jsonify, request, send_from_directory
from flask_login import current_user, login_required
from sqlalchemy.exc import IntegrityError

from app.extensions import db
from app.models.document import Document, DocumentSignature
from app.models.user import ROLE_ADMIN, User
from app.utils.decorators import role_required
from app.utils.file_upload import InvalidFileError, save_upload

documents_bp = Blueprint("documents", __name__)

ALLOWED_EXTENSIONS = {"pdf"}


@documents_bp.get("")
@login_required
def list_documents():
    documents = Document.query.filter_by(is_active=True).order_by(Document.uploaded_at.desc()).all()
    return jsonify([d.to_dict(current_user_id=current_user.id) for d in documents])


@documents_bp.get("/<int:document_id>")
@login_required
def get_document(document_id):
    document = Document.query.get_or_404(document_id)
    return jsonify(document.to_dict(current_user_id=current_user.id))


@documents_bp.get("/<int:document_id>/download")
@login_required
def download_document(document_id):
    document = Document.query.get_or_404(document_id)
    directory = os.path.join(current_app.config["UPLOAD_FOLDER"], "documents")
    return send_from_directory(
        directory, document.stored_filename, download_name=document.original_filename
    )


@documents_bp.post("")
@role_required(ROLE_ADMIN)
def create_document():
    title = (request.form.get("title") or "").strip()
    if not title:
        return jsonify({"error": "Bad Request", "message": "יש להזין כותרת"}), 400

    file_storage = request.files.get("file")
    try:
        saved = save_upload(file_storage, "documents", ALLOWED_EXTENSIONS)
    except InvalidFileError as exc:
        return jsonify({"error": "Bad Request", "message": str(exc)}), 400

    document = Document(
        title=title,
        description=request.form.get("description"),
        requires_signature=request.form.get("requires_signature", "true") != "false",
        uploaded_by=current_user.id,
        **saved,
    )
    db.session.add(document)
    db.session.commit()
    return jsonify(document.to_dict(current_user_id=current_user.id)), 201


@documents_bp.put("/<int:document_id>")
@role_required(ROLE_ADMIN)
def update_document(document_id):
    document = Document.query.get_or_404(document_id)
    data = request.get_json(silent=True) or {}

    if "title" in data:
        document.title = data["title"].strip()
    if "description" in data:
        document.description = data["description"]
    if "is_active" in data:
        document.is_active = bool(data["is_active"])

    db.session.commit()
    return jsonify(document.to_dict(current_user_id=current_user.id))


@documents_bp.post("/<int:document_id>/sign")
@login_required
def sign_document(document_id):
    document = Document.query.get_or_404(document_id)

    existing = DocumentSignature.query.filter_by(
        document_id=document.id, user_id=current_user.id
    ).first()
    if existing:
        return jsonify({"error": "Conflict", "message": "כבר חתמת על מסמך זה"}), 409

    signature = DocumentSignature(
        document_id=document.id,
        user_id=current_user.id,
        ip_address=request.headers.get("X-Forwarded-For", request.remote_addr),
        user_agent=request.headers.get("User-Agent", "")[:255],
    )
    db.session.add(signature)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Conflict", "message": "כבר חתמת על מסמך זה"}), 409

    return jsonify(signature.to_dict()), 201


@documents_bp.get("/<int:document_id>/signatures")
@role_required(ROLE_ADMIN)
def document_signatures(document_id):
    document = Document.query.get_or_404(document_id)
    signed_user_ids = {s.user_id for s in document.signatures}
    not_signed = User.query.filter(
        User.is_active.is_(True), ~User.id.in_(signed_user_ids)
    ).all()

    return jsonify(
        {
            "signed": [s.to_dict() for s in document.signatures],
            "not_signed": [
                {"id": u.id, "full_name": u.full_name, "apartment_number": u.apartment_number}
                for u in not_signed
            ],
        }
    )
