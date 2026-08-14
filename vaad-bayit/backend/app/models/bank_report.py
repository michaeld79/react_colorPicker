from datetime import datetime

from app.extensions import db
from app.utils.serializers import jsonable


class BankReport(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    period_start = db.Column(db.Date, nullable=False)
    period_end = db.Column(db.Date, nullable=False)
    opening_balance = db.Column(db.Numeric(10, 2), nullable=False)
    closing_balance = db.Column(db.Numeric(10, 2), nullable=False)
    total_income = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    total_expenses = db.Column(db.Numeric(10, 2), nullable=False, default=0)
    stored_filename = db.Column(db.String(255), nullable=True)
    original_filename = db.Column(db.String(255), nullable=True)
    file_path = db.Column(db.String(500), nullable=True)
    notes = db.Column(db.Text, nullable=True)
    uploaded_by = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "period_start": jsonable(self.period_start),
            "period_end": jsonable(self.period_end),
            "opening_balance": jsonable(self.opening_balance),
            "closing_balance": jsonable(self.closing_balance),
            "total_income": jsonable(self.total_income),
            "total_expenses": jsonable(self.total_expenses),
            "original_filename": self.original_filename,
            "has_file": bool(self.file_path),
            "notes": self.notes,
            "uploaded_at": jsonable(self.uploaded_at),
        }
