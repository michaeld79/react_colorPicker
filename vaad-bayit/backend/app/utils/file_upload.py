import os
import uuid

from flask import current_app
from werkzeug.utils import secure_filename


class InvalidFileError(ValueError):
    pass


def save_upload(file_storage, subfolder, allowed_ext, max_bytes=None):
    if file_storage is None or file_storage.filename == "":
        raise InvalidFileError("לא נבחר קובץ")

    original_filename = secure_filename(file_storage.filename)
    ext = original_filename.rsplit(".", 1)[-1].lower() if "." in original_filename else ""
    if ext not in allowed_ext:
        raise InvalidFileError(f"סוג קובץ לא נתמך: .{ext}")

    max_bytes = max_bytes or current_app.config["MAX_CONTENT_LENGTH"]
    file_storage.seek(0, os.SEEK_END)
    size = file_storage.tell()
    file_storage.seek(0)
    if size > max_bytes:
        raise InvalidFileError("הקובץ גדול מדי")

    stored_filename = f"{uuid.uuid4().hex}.{ext}"
    target_dir = os.path.join(current_app.config["UPLOAD_FOLDER"], subfolder)
    os.makedirs(target_dir, exist_ok=True)
    file_path = os.path.join(target_dir, stored_filename)
    file_storage.save(file_path)

    return {
        "stored_filename": stored_filename,
        "original_filename": original_filename,
        "file_path": file_path,
    }
