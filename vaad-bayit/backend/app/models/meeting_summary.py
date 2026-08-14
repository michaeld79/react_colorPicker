from datetime import datetime

from app.extensions import db


class MeetingSummary(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    body = db.Column(db.Text, nullable=False)
    meeting_date = db.Column(db.Date, nullable=False)
    created_by = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    author = db.relationship("User")
    attachments = db.relationship(
        "MeetingSummaryAttachment", backref="meeting_summary", cascade="all, delete-orphan"
    )

    def to_dict(self, include_attachments=True):
        data = {
            "id": self.id,
            "title": self.title,
            "body": self.body,
            "meeting_date": self.meeting_date.isoformat() if self.meeting_date else None,
            "author_name": self.author.full_name if self.author else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
        if include_attachments:
            data["attachments"] = [a.to_dict() for a in self.attachments]
        return data


class MeetingSummaryAttachment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    meeting_summary_id = db.Column(
        db.Integer, db.ForeignKey("meeting_summary.id"), nullable=False
    )
    stored_filename = db.Column(db.String(255), nullable=False)
    original_filename = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(500), nullable=False)
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "original_filename": self.original_filename,
            "download_url": f"/api/meeting-summaries/{self.meeting_summary_id}/attachments/{self.id}/download",
        }
