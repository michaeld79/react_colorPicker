def register_blueprints(app):
    from .announcements import announcements_bp
    from .auth import auth_bp
    from .budget import budget_bp
    from .contact import contact_bp
    from .dashboard import dashboard_bp
    from .documents import documents_bp
    from .meeting_summaries import meeting_summaries_bp
    from .users import users_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(users_bp, url_prefix="/api/users")
    app.register_blueprint(announcements_bp, url_prefix="/api/announcements")
    app.register_blueprint(meeting_summaries_bp, url_prefix="/api/meeting-summaries")
    app.register_blueprint(budget_bp, url_prefix="/api")
    app.register_blueprint(contact_bp, url_prefix="/api/contact")
    app.register_blueprint(documents_bp, url_prefix="/api/documents")
    app.register_blueprint(dashboard_bp, url_prefix="/api/dashboard")
