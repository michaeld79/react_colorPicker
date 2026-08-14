from datetime import datetime

from app.extensions import db
from app.utils.serializers import jsonable


class ContactMessage(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    sender_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    subject = db.Column(db.String(200), nullable=True)
    body = db.Column(db.Text, nullable=False)
    is_read = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    sender = db.relationship("User")

    def to_dict(self):
        return {
            "id": self.id,
            "sender_name": self.sender.full_name if self.sender else None,
            "sender_email": self.sender.email if self.sender else None,
            "subject": self.subject,
            "body": self.body,
            "is_read": self.is_read,
            "created_at": jsonable(self.created_at),
        }
