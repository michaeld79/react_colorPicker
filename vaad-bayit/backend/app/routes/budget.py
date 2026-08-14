import os
from collections import OrderedDict
from datetime import datetime

from flask import Blueprint, current_app, jsonify, request, send_from_directory
from flask_login import current_user, login_required

from app.extensions import db
from app.models.bank_report import BankReport
from app.models.budget_entry import ENTRY_TYPE_EXPENSE, ENTRY_TYPE_INCOME, BudgetEntry
from app.models.expense import EXPENSE_TYPE_FIXED, EXPENSE_TYPE_OCCASIONAL, Expense
from app.models.user import ROLE_ADMIN
from app.utils.decorators import role_required
from app.utils.file_upload import InvalidFileError, save_upload

budget_bp = Blueprint("budget", __name__)

BANK_REPORT_EXTENSIONS = {"pdf", "csv"}


def _parse_date(value, field_name):
    try:
        return datetime.strptime(value, "%Y-%m-%d").date()
    except (TypeError, ValueError):
        raise ValueError(f"פורמט תאריך לא תקין עבור {field_name}")


# ---------------------------------------------------------------- Expenses --

@budget_bp.get("/expenses")
@login_required
def list_expenses():
    query = Expense.query
    expense_type = request.args.get("type")
    if expense_type in (EXPENSE_TYPE_FIXED, EXPENSE_TYPE_OCCASIONAL):
        query = query.filter_by(expense_type=expense_type)
    expenses = query.order_by(Expense.expense_date.desc()).all()
    return jsonify([e.to_dict() for e in expenses])


@budget_bp.post("/expenses")
@role_required(ROLE_ADMIN)
def create_expense():
    data = request.get_json(silent=True) or {}
    expense_type = data.get("expense_type")
    if expense_type not in (EXPENSE_TYPE_FIXED, EXPENSE_TYPE_OCCASIONAL):
        return jsonify({"error": "Bad Request", "message": "סוג הוצאה לא תקין"}), 400

    try:
        amount = float(data.get("amount"))
        expense_date = _parse_date(data.get("expense_date"), "expense_date")
    except (TypeError, ValueError) as exc:
        return jsonify({"error": "Bad Request", "message": str(exc) or "נתונים לא תקינים"}), 400

    category = (data.get("category") or "").strip()
    if not category:
        return jsonify({"error": "Bad Request", "message": "יש למלא קטגוריה"}), 400

    expense = Expense(
        expense_type=expense_type,
        category=category,
        amount=amount,
        description=data.get("description"),
        expense_date=expense_date,
        recurrence_interval=data.get("recurrence_interval") if expense_type == EXPENSE_TYPE_FIXED else None,
        created_by=current_user.id,
    )
    db.session.add(expense)
    db.session.flush()

    if expense_type == EXPENSE_TYPE_OCCASIONAL:
        db.session.add(
            BudgetEntry(
                entry_type=ENTRY_TYPE_EXPENSE,
                amount=amount,
                category=category,
                description=expense.description,
                entry_date=expense_date,
                source_type="expense",
                source_id=expense.id,
                period_label=None,
                created_by=current_user.id,
            )
        )

    db.session.commit()
    return jsonify(expense.to_dict()), 201


@budget_bp.put("/expenses/<int:expense_id>")
@role_required(ROLE_ADMIN)
def update_expense(expense_id):
    expense = Expense.query.get_or_404(expense_id)
    data = request.get_json(silent=True) or {}

    if "category" in data:
        expense.category = data["category"].strip()
    if "amount" in data:
        expense.amount = data["amount"]
    if "description" in data:
        expense.description = data["description"]
    if "expense_date" in data:
        try:
            expense.expense_date = _parse_date(data["expense_date"], "expense_date")
        except ValueError as exc:
            return jsonify({"error": "Bad Request", "message": str(exc)}), 400
    if "recurrence_interval" in data and expense.expense_type == EXPENSE_TYPE_FIXED:
        expense.recurrence_interval = data["recurrence_interval"]
    if "is_active" in data:
        expense.is_active = bool(data["is_active"])

    db.session.commit()
    return jsonify(expense.to_dict())


@budget_bp.delete("/expenses/<int:expense_id>")
@role_required(ROLE_ADMIN)
def delete_expense(expense_id):
    expense = Expense.query.get_or_404(expense_id)

    if expense.expense_type == EXPENSE_TYPE_FIXED:
        expense.is_active = False
        db.session.commit()
        return jsonify(expense.to_dict())

    BudgetEntry.query.filter_by(source_type="expense", source_id=expense.id).delete()
    db.session.delete(expense)
    db.session.commit()
    return "", 204


@budget_bp.post("/expenses/fixed/log-month")
@role_required(ROLE_ADMIN)
def log_fixed_expenses_for_month():
    data = request.get_json(silent=True) or {}
    period_label = data.get("period_label") or datetime.utcnow().strftime("%Y-%m")

    fixed_expenses = Expense.query.filter_by(
        expense_type=EXPENSE_TYPE_FIXED, is_active=True
    ).all()

    already_logged_ids = {
        e.source_id
        for e in BudgetEntry.query.filter_by(
            source_type="expense", period_label=period_label
        ).all()
    }

    created = 0
    for expense in fixed_expenses:
        if expense.id in already_logged_ids:
            continue
        db.session.add(
            BudgetEntry(
                entry_type=ENTRY_TYPE_EXPENSE,
                amount=expense.amount,
                category=expense.category,
                description=expense.description,
                entry_date=datetime.utcnow().date(),
                source_type="expense",
                source_id=expense.id,
                period_label=period_label,
                created_by=current_user.id,
            )
        )
        created += 1

    db.session.commit()
    return jsonify({"period_label": period_label, "created": created, "skipped": len(fixed_expenses) - created})


# ------------------------------------------------------------- Bank reports --

@budget_bp.get("/bank-reports")
@role_required(ROLE_ADMIN)
def list_bank_reports():
    reports = BankReport.query.order_by(BankReport.period_end.desc()).all()
    return jsonify([r.to_dict() for r in reports])


@budget_bp.post("/bank-reports")
@role_required(ROLE_ADMIN)
def create_bank_report():
    form = request.form if request.form else (request.get_json(silent=True) or {})

    try:
        period_start = _parse_date(form.get("period_start"), "period_start")
        period_end = _parse_date(form.get("period_end"), "period_end")
        opening_balance = float(form.get("opening_balance"))
        closing_balance = float(form.get("closing_balance"))
    except (TypeError, ValueError) as exc:
        return jsonify({"error": "Bad Request", "message": str(exc) or "נתונים לא תקינים"}), 400

    report = BankReport(
        period_start=period_start,
        period_end=period_end,
        opening_balance=opening_balance,
        closing_balance=closing_balance,
        total_income=float(form.get("total_income") or 0),
        total_expenses=float(form.get("total_expenses") or 0),
        notes=form.get("notes"),
        uploaded_by=current_user.id,
    )

    file_storage = request.files.get("file") if request.files else None
    if file_storage and file_storage.filename:
        try:
            saved = save_upload(file_storage, "bank_reports", BANK_REPORT_EXTENSIONS)
        except InvalidFileError as exc:
            return jsonify({"error": "Bad Request", "message": str(exc)}), 400
        report.stored_filename = saved["stored_filename"]
        report.original_filename = saved["original_filename"]
        report.file_path = saved["file_path"]

    db.session.add(report)
    db.session.flush()

    entries_sum = (
        db.session.query(db.func.sum(BudgetEntry.amount))
        .filter(
            BudgetEntry.entry_date >= period_start,
            BudgetEntry.entry_date <= period_end,
            BudgetEntry.entry_type == ENTRY_TYPE_INCOME,
        )
        .scalar() or 0
    ) - (
        db.session.query(db.func.sum(BudgetEntry.amount))
        .filter(
            BudgetEntry.entry_date >= period_start,
            BudgetEntry.entry_date <= period_end,
            BudgetEntry.entry_type == ENTRY_TYPE_EXPENSE,
        )
        .scalar() or 0
    )

    expected_closing = float(opening_balance) + float(entries_sum)
    delta = round(float(closing_balance) - expected_closing, 2)

    if abs(delta) >= 0.01:
        db.session.add(
            BudgetEntry(
                entry_type=ENTRY_TYPE_INCOME if delta > 0 else ENTRY_TYPE_EXPENSE,
                amount=abs(delta),
                category="התאמת בנק",
                description=f"התאמה אוטומטית לדו\"ח בנק {period_start.isoformat()}–{period_end.isoformat()}",
                entry_date=period_end,
                source_type="bank_report",
                source_id=report.id,
                period_label=None,
                created_by=current_user.id,
            )
        )

    db.session.commit()
    return jsonify(report.to_dict()), 201


@budget_bp.get("/bank-reports/<int:report_id>/download")
@role_required(ROLE_ADMIN)
def download_bank_report(report_id):
    report = BankReport.query.get_or_404(report_id)
    if not report.file_path:
        return jsonify({"error": "Not Found", "message": "לא הועלה קובץ לדו\"ח זה"}), 404
    directory = os.path.join(current_app.config["UPLOAD_FOLDER"], "bank_reports")
    return send_from_directory(
        directory, report.stored_filename, download_name=report.original_filename
    )


@budget_bp.delete("/bank-reports/<int:report_id>")
@role_required(ROLE_ADMIN)
def delete_bank_report(report_id):
    report = BankReport.query.get_or_404(report_id)
    if report.file_path and os.path.exists(report.file_path):
        os.remove(report.file_path)
    BudgetEntry.query.filter_by(source_type="bank_report", source_id=report.id).delete()
    db.session.delete(report)
    db.session.commit()
    return "", 204


# ------------------------------------------------------------------ Budget --

@budget_bp.get("/budget/summary")
@login_required
def budget_summary():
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

    entries = BudgetEntry.query.order_by(BudgetEntry.entry_date.asc()).all()
    monthly = OrderedDict()
    for entry in entries:
        month_key = entry.entry_date.strftime("%Y-%m")
        bucket = monthly.setdefault(month_key, {"month": month_key, "income": 0.0, "expense": 0.0})
        if entry.entry_type == ENTRY_TYPE_INCOME:
            bucket["income"] += float(entry.amount)
        else:
            bucket["expense"] += float(entry.amount)

    monthly_series = list(monthly.values())[-12:]

    return jsonify({"current_balance": current_balance, "monthly": monthly_series})


@budget_bp.get("/budget/entries")
@login_required
def budget_entries():
    query = BudgetEntry.query
    date_from = request.args.get("from")
    date_to = request.args.get("to")
    entry_type = request.args.get("type")

    if date_from:
        query = query.filter(BudgetEntry.entry_date >= _parse_date(date_from, "from"))
    if date_to:
        query = query.filter(BudgetEntry.entry_date <= _parse_date(date_to, "to"))
    if entry_type in (ENTRY_TYPE_INCOME, ENTRY_TYPE_EXPENSE):
        query = query.filter(BudgetEntry.entry_type == entry_type)

    entries = query.order_by(BudgetEntry.entry_date.desc()).limit(500).all()
    return jsonify([e.to_dict() for e in entries])
