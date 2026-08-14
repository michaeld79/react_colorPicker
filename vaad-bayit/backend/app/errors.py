from flask import jsonify
from werkzeug.exceptions import HTTPException


def register_error_handlers(app):
    @app.errorhandler(HTTPException)
    def handle_http_exception(err):
        response = jsonify({"error": err.name, "message": err.description})
        response.status_code = err.code
        return response

    @app.errorhandler(Exception)
    def handle_unexpected_exception(err):
        app.logger.exception(err)
        response = jsonify({"error": "Internal Server Error", "message": "אירעה שגיאה בלתי צפויה"})
        response.status_code = 500
        return response
