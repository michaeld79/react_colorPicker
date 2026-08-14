from app import create_app
from app.extensions import db
from app.models.user import ROLE_ADMIN, User

app = create_app()

with app.app_context():
    email = app.config["ADMIN_SEED_EMAIL"].strip().lower()
    password = app.config["ADMIN_SEED_PASSWORD"]

    existing = User.query.filter_by(email=email).first()
    if existing:
        print(f"משתמש אדמין כבר קיים: {email}")
    else:
        admin = User(
            email=email,
            full_name="מנהל מערכת",
            role=ROLE_ADMIN,
            must_change_password=True,
        )
        admin.set_password(password)
        db.session.add(admin)
        db.session.commit()
        print(f"נוצר משתמש אדמין: {email}")
