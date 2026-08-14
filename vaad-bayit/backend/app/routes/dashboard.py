from flask import Blueprint, jsonify
from flask_login import current_user, login_required

from app.extensions import db
from app.models.announcement import Announcement
from app.models.budget_entry import ENTRY_TYPE_EXPENSE, ENTRY_TYPE_INCOME, BudgetEntry
from app.models.document import Document, DocumentSignature

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.get("/summary")
@login_required
def summary():
    total_income = (
        db.session.query(db.func.sum(BudgetEntry.amount))
        .filter(BudgetEntry.entry_type == ENTRY_TYPE_INCOME)
        .scalar() or 0
    )
    total_expense = (
        db.session.query(db.func.sum(BudgetEntry.amount))
        .filter(BudgetEntry.entry_type == ENTRY_TYPE_EXPENSE)
        .scalar() or 0
    )
    current_balance = float(total_income) - float(total_expense)

    latest_announcement = Announcement.query.order_by(Announcement.created_at.desc()).first()

    signed_document_ids = {
        s.document_id
        for s in DocumentSignature.query.filter_by(user_id=current_user.id).all()
    }
    pending_signatures = Document.query.filter(
        Document.is_active.is_(True),
        Document.requires_signature.is_(True),
        ~Document.id.in_(signed_document_ids),
    ).count()

    return jsonify(
        {
            "current_balance": current_balance,
            "latest_announcement": latest_announcement.to_dict() if latest_announcement else None,
            "pending_signatures": pending_signatures,
        }
    )
