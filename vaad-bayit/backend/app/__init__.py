import os

from flask import Flask, jsonify

from .config import Config
from .errors import register_error_handlers
from .extensions import cors, csrf, db, login_manager, migrate

BACKEND_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def create_app(config_class=Config):
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_object(config_class)

    os.makedirs(app.instance_path, exist_ok=True)

    db_uri = app.config["SQLALCHEMY_DATABASE_URI"]
    if db_uri.startswith("sqlite:///") and not db_uri.startswith("sqlite:////"):
        db_name = db_uri[len("sqlite:///") :]
        app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///" + os.path.join(
            app.instance_path, db_name
        )

    if not os.path.isabs(app.config["UPLOAD_FOLDER"]):
        app.config["UPLOAD_FOLDER"] = os.path.join(BACKEND_ROOT, app.config["UPLOAD_FOLDER"])

    db.init_app(app)
    migrate.init_app(app, db)
    login_manager.init_app(app)
    csrf.init_app(app)
    cors.init_app(app, supports_credentials=True, origins=app.config["CORS_ORIGINS"])

    @login_manager.unauthorized_handler
    def unauthorized():
        return jsonify({"error": "Unauthorized", "message": "יש להתחבר"}), 401

    from . import models  # noqa: F401  (registers models with SQLAlchemy)

    for sub in ("bank_reports", "meeting_summaries", "documents"):
        os.makedirs(os.path.join(app.config["UPLOAD_FOLDER"], sub), exist_ok=True)

    from .routes import register_blueprints

    register_blueprints(app)

    register_error_handlers(app)

    return app
