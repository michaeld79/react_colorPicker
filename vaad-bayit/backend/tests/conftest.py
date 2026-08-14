import pytest

from app import create_app
from app.config import Config
from app.extensions import db as _db
from app.models.user import ROLE_ADMIN, ROLE_RESIDENT, User


class TestConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite://"
    WTF_CSRF_ENABLED = False
    UPLOAD_FOLDER = "/tmp/vaad_bayit_test_uploads"


@pytest.fixture
def app():
    application = create_app(TestConfig)
    with application.app_context():
        _db.create_all()

    # Deliberately not holding the app context open here: if it stayed
    # pushed while the test client makes requests, Flask's RequestContext
    # would reuse it instead of pushing a fresh one per request, which
    # leaks Flask-Login's per-request `g` user cache across simulated
    # requests from different test clients (looks like sessions "mixing up").
    yield application

    with application.app_context():
        _db.session.remove()
        _db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def db(app):
    return _db


def _make_user(app, email, role, password="password123", must_change_password=False, **extra):
    with app.app_context():
        user = User(
            email=email, full_name=f"Test {role}", role=role,
            must_change_password=must_change_password, **extra
        )
        user.set_password(password)
        _db.session.add(user)
        _db.session.commit()
        _db.session.refresh(user)
        _db.session.expunge(user)
    return user


@pytest.fixture
def admin_user(app):
    return _make_user(app, "admin@test.local", ROLE_ADMIN)


@pytest.fixture
def resident_user(app):
    return _make_user(app, "resident@test.local", ROLE_RESIDENT)


def _login(client, email, password="password123"):
    return client.post("/api/auth/login", json={"email": email, "password": password})


@pytest.fixture
def admin_client(app, admin_user):
    independent_client = app.test_client()
    _login(independent_client, admin_user.email)
    return independent_client


@pytest.fixture
def resident_client(app, resident_user):
    independent_client = app.test_client()
    _login(independent_client, resident_user.email)
    return independent_client
