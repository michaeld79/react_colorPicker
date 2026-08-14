# ועד בית (Vaad Bayit)

אתר לניהול בניין משותף עבור ועד הבית והדיירים: ניהול תקציב, סיכומי אסיפות דיירים, הודעות חשובות, יצירת קשר עם הוועד וחתימת מסמכים דיגיטלית.

- **Backend**: Python (Flask + SQLAlchemy + Flask-Login, SQLite)
- **Frontend**: React + Vite, ממשק בעברית מימין לשמאל (RTL), מותאם למובייל ולמחשב

## הרצה מקומית

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env            # ולערוך: SECRET_KEY, ADMIN_SEED_EMAIL, ADMIN_SEED_PASSWORD

export FLASK_APP=run.py         # Windows (PowerShell): $env:FLASK_APP="run.py"
flask db upgrade                # יוצר את מסד הנתונים (instance/vaad_bayit.db)
python seed.py                  # יוצר את משתמש האדמין הראשון

flask run                       # http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev                     # http://localhost:5173 (מפנה בקשות /api ל-backend על פורט 5000)
```

לאחר מכן יש להיכנס בכתובת http://localhost:5173/login עם הפרטים שהוגדרו ב-`ADMIN_SEED_EMAIL`/`ADMIN_SEED_PASSWORD`.

## מבנה הרשאות

- **דייר**: נרשם על ידי אדמין בלבד (מסך "ניהול משתמשים"), מקבל סיסמה ראשונית `12345678`, ובכניסה הראשונה מנותב אוטומטית למסך החלפת סיסמה.
- **ועד-בית (אדמין)**: יכול לנהל תקציב, לפרסם הודעות וסיכומי אסיפות, להעלות מסמכים לחתימה, לצפות בהודעות פנייה, ולנהל משתמשים (רישום, חסימה, קידום לאדמין, איפוס סיסמה).
- מסך **ההודעות החשובות** (`/announcements`) ציבורי ואינו דורש התחברות. שאר המערכת דורשת login.

## בדיקות (Backend)

```bash
cd backend
source venv/bin/activate
python -m pytest tests/ -q
```

הבדיקות משתמשות ב-SQLite בזיכרון ואינן נוגעות במסד הנתונים האמיתי.

## מבנה תיקיות

```
backend/app/models/     מודלים (SQLAlchemy)
backend/app/routes/     API endpoints (Flask blueprints)
backend/app/utils/      הרשאות, העלאת קבצים
backend/uploads/        קבצים שהועלו (דוחות בנק, סיכומי אסיפות, מסמכים)
frontend/src/api/       קריאות ל-API
frontend/src/pages/     מסכי האתר
frontend/src/components/ רכיבים משותפים ופריסה
```
