from datetime import datetime

from app.extensions import db
from app.utils.serializers import jsonable


class Document(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=True)
    stored_filename = db.Column(db.String(255), nullable=False)
    original_filename = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(500), nullable=False)
    requires_signature = db.Column(db.Boolean, nullable=False, default=True)
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    uploaded_by = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)

    signatures = db.relationship(
        "DocumentSignature", backref="document", cascade="all, delete-orphan"
    )

    def to_dict(self, current_user_id=None):
        data = {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "original_filename": self.original_filename,
            "requires_signature": self.requires_signature,
            "is_active": self.is_active,
            "uploaded_at": jsonable(self.uploaded_at),
            "signature_count": len(self.signatures),
        }
        if current_user_id is not None:
            data["has_signed"] = any(s.user_id == current_user_id for s in self.signatures)
        return data


class DocumentSignature(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    document_id = db.Column(db.Integer, db.ForeignKey("document.id"), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    signed_at = db.Column(db.DateTime, default=datetime.utcnow)
    ip_address = db.Column(db.String(45), nullable=True)
    user_agent = db.Column(db.String(255), nullable=True)

    user = db.relationship("User")

    __table_args__ = (
        db.UniqueConstraint("document_id", "user_id", name="uq_doc_signature_once"),
    )

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "user_name": self.user.full_name if self.user else None,
            "apartment_number": self.user.apartment_number if self.user else None,
            "signed_at": jsonable(self.signed_at),
            "ip_address": self.ip_address,
        }
