from datetime import datetime

from app.extensions import db
from app.utils.serializers import jsonable

ENTRY_TYPE_INCOME = "income"
ENTRY_TYPE_EXPENSE = "expense"


class BudgetEntry(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    entry_type = db.Column(db.String(10), nullable=False)
    amount = db.Column(db.Numeric(10, 2), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    description = db.Column(db.Text, nullable=True)
    entry_date = db.Column(db.Date, nullable=False)
    source_type = db.Column(db.String(20), nullable=False)  # 'expense' | 'bank_report' | 'manual'
    source_id = db.Column(db.Integer, nullable=True)
    period_label = db.Column(db.String(7), nullable=True)  # 'YYYY-MM'
    created_by = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    __table_args__ = (
        db.UniqueConstraint(
            "source_type", "source_id", "period_label", name="uq_budget_entry_source_period"
        ),
    )

    def to_dict(self):
        return {
            "id": self.id,
            "entry_type": self.entry_type,
            "amount": jsonable(self.amount),
            "category": self.category,
            "description": self.description,
            "entry_date": jsonable(self.entry_date),
            "source_type": self.source_type,
            "source_id": self.source_id,
            "created_at": jsonable(self.created_at),
        }
