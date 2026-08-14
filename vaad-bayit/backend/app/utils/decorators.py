from functools import wraps

from flask import jsonify
from flask_login import current_user


def role_required(*roles):
    def decorator(fn):
        @wraps(fn)
        def wrapped(*args, **kwargs):
            if not current_user.is_authenticated:
                return jsonify({"error": "Unauthorized", "message": "יש להתחבר"}), 401
            if current_user.role not in roles:
                return jsonify({"error": "Forbidden", "message": "אין הרשאה לפעולה זו"}), 403
            return fn(*args, **kwargs)

        return wrapped

    return decorator
