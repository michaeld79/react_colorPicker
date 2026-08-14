from datetime import datetime

from app.extensions import db
from app.utils.serializers import jsonable

EXPENSE_TYPE_FIXED = "fixed"
EXPENSE_TYPE_OCCASIONAL = "occasional"


class Expense(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    expense_type = db.Column(db.String(10), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    amount = db.Column(db.Numeric(10, 2), nullable=False)
    description = db.Column(db.Text, nullable=True)
    expense_date = db.Column(db.Date, nullable=False)
    recurrence_interval = db.Column(db.String(10), nullable=True)  # 'monthly' | 'yearly'
    is_active = db.Column(db.Boolean, nullable=False, default=True)
    created_by = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "expense_type": self.expense_type,
            "category": self.category,
            "amount": jsonable(self.amount),
            "description": self.description,
            "expense_date": jsonable(self.expense_date),
            "recurrence_interval": self.recurrence_interval,
            "is_active": self.is_active,
            "created_at": jsonable(self.created_at),
        }
