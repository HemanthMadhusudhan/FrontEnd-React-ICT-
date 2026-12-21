import hashlib
import hmac
import json
import mimetypes
import os
import re
import secrets
import sqlite3
import sys
import time
from contextlib import contextmanager
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from getpass import getpass
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parent
BUILD_DIR = ROOT / "dist"
DATABASE_DIR = ROOT / "storage"
DATABASE_PATH = DATABASE_DIR / "hogwarts.sqlite3"
SESSION_SECONDS = 7 * 24 * 60 * 60
MAX_REQUEST_BYTES = 16_384
EMAIL_PATTERN = re.compile(r"^[^@\s]{1,64}@[^@\s]+\.[^@\s]{2,}$")
FULL_NAME_PATTERN = re.compile(r"^[^\W\d_]+(?:[ .'-][^\W\d_]+)*$")
ALLOWED_TOPICS = {
    "transfiguration",
    "charms",
    "potions",
    "herbology",
    "astronomy",
    "defense",
    "engineering",
    "computing",
    "architecture",
    "applied-sciences",
    "other",
}
ENQUIRY_STATUSES = {"new", "in-progress", "resolved"}
DEV_FRONTEND_ORIGINS = {
    "http://localhost:3000",
    "http://127.0.0.1:3000",
}


def connect_database():
    connection = sqlite3.connect(DATABASE_PATH, timeout=5)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


@contextmanager
def database():
    connection = connect_database()
    try:
        with connection:
            yield connection
    finally:
        connection.close()


def initialize_database():
    DATABASE_DIR.mkdir(exist_ok=True)
    with database() as connection:
        connection.execute("PRAGMA journal_mode = WAL")
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_salt BLOB NOT NULL,
                password_hash BLOB NOT NULL,
                role TEXT NOT NULL DEFAULT 'student',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS enquiries (
                id INTEGER PRIMARY KEY,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL,
                topic TEXT NOT NULL,
                message TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'new',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
            """
        )
        user_columns = {
            row["name"] for row in connection.execute("PRAGMA table_info(users)")
        }
        if "role" not in user_columns:
            connection.execute(
                "ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'student'"
            )
        enquiry_columns = {
            row["name"] for row in connection.execute("PRAGMA table_info(enquiries)")
        }
        if "status" not in enquiry_columns:
            connection.execute(
                "ALTER TABLE enquiries ADD COLUMN status TEXT NOT NULL DEFAULT 'new'"
            )


def password_digest(password, salt):
    return hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=16_384,
        r=8,
        p=1,
        dklen=32,
    )


def create_admin(full_name, email, password):
    normalized_name = full_name.strip()
    normalized_email = email.strip().lower()
    if not 2 <= len(normalized_name) <= 80:
        raise ValueError("Enter a name between 2 and 80 characters.")
    if len(normalized_email) > 254 or not EMAIL_PATTERN.fullmatch(normalized_email):
        raise ValueError("Enter a valid email address.")
    if not 12 <= len(password) <= 128:
        raise ValueError("Use an admin password between 12 and 128 characters.")

    salt = secrets.token_bytes(16)
    digest = password_digest(password, salt)
    with database() as connection:
        connection.execute(
            """
            INSERT INTO users (full_name, email, password_salt, password_hash, role)
            VALUES (?, ?, ?, ?, 'admin')
            """,
            (normalized_name, normalized_email, salt, digest),
        )


class SiteHandler(BaseHTTPRequestHandler):
    server_version = "HogwartsSchool/1.0"

    def send_json(self, status, payload, extra_headers=None):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "same-origin")
        if extra_headers:
            for name, value in extra_headers:
                self.send_header(name, value)
        self.end_headers()
        self.wfile.write(body)

    def read_json(self):
        if not self.headers.get("Content-Type", "").lower().startswith(
            "application/json"
        ):
            self.send_json(415, {"error": "Send the form as JSON."})
            return None

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_json(400, {"error": "The request size is invalid."})
            return None

        if length < 1:
            self.send_json(400, {"error": "The request body is empty."})
            return None
        if length > MAX_REQUEST_BYTES:
            self.send_json(413, {"error": "The submitted form is too large."})
            return None

        try:
            payload = json.loads(self.rfile.read(length))
        except (json.JSONDecodeError, UnicodeDecodeError):
            self.send_json(400, {"error": "The form data could not be read."})
            return None

        if not isinstance(payload, dict):
            self.send_json(400, {"error": "The form data must be an object."})
            return None
        return payload

    def has_same_origin(self):
        origin = self.headers.get("Origin")
        if not origin:
            return True
        parsed_origin = urlsplit(origin)
        is_same_origin = parsed_origin.netloc == self.headers.get("Host")
        is_local_dev_origin = origin in DEV_FRONTEND_ORIGINS
        if parsed_origin.scheme != "http" or not (
            is_same_origin or is_local_dev_origin
        ):
            self.send_json(403, {"error": "The request origin was not accepted."})
            return False
        return True

    def current_user(self):
        cookie = SimpleCookie()
        cookie.load(self.headers.get("Cookie", ""))
        session_cookie = cookie.get("session")
        if session_cookie is None:
            return None

        token_hash = hashlib.sha256(session_cookie.value.encode("utf-8")).hexdigest()
        now = int(time.time())
        with database() as connection:
            row = connection.execute(
                """
                SELECT users.id, users.full_name, users.email, users.created_at,
                       users.role
                FROM sessions
                JOIN users ON users.id = sessions.user_id
                WHERE sessions.token_hash = ? AND sessions.expires_at > ?
                """,
                (token_hash, now),
            ).fetchone()
            connection.execute(
                "DELETE FROM sessions WHERE expires_at <= ?", (now,)
            )
        return row

    def set_session_cookie(self, token):
        return (
            "Set-Cookie",
            f"session={token}; Path=/; HttpOnly; SameSite=Strict; "
            f"Max-Age={SESSION_SECONDS}",
        )

    def clear_session_cookie(self):
        return (
            "Set-Cookie",
            "session=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0",
        )

    def create_session(self, user_id):
        token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()
        with database() as connection:
            connection.execute(
                "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
                (token_hash, user_id, int(time.time()) + SESSION_SECONDS),
            )
        return token

    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/api/session":
            try:
                user = self.current_user()
            except sqlite3.Error:
                self.log_app_error("Could not read the current session from SQLite.")
                self.send_json(500, {"error": "We could not load your account. Please retry."})
                return
            if user is None:
                self.send_json(401, {"error": "Please sign in to continue."})
                return
            self.send_json(
                200,
                {
                    "user": {
                        "name": user["full_name"],
                        "email": user["email"],
                        "createdAt": user["created_at"],
                        "role": user["role"],
                    }
                },
            )
            return

        if path == "/api/admin/enquiries":
            self.list_enquiries()
            return
        if path == "/api/admin/students":
            self.list_students()
            return

        if path.startswith("/api/"):
            self.send_json(404, {"error": "That API route does not exist."})
            return

        if not (BUILD_DIR / "index.html").is_file():
            self.send_error(
                503,
                "The React frontend is not built. Run `npm run build` in the Frontend folder.",
            )
            return

        static_root = BUILD_DIR
        relative_path = "index.html" if path in ("", "/") else unquote(path).lstrip(
            "/"
        )
        requested_path = (static_root / relative_path).resolve()
        if os.path.commonpath((str(static_root), str(requested_path))) != str(
            static_root
        ):
            self.send_error(404)
            return
        if not requested_path.is_file():
            requested_path = static_root / "index.html"

        content_type, _ = mimetypes.guess_type(requested_path.name)
        content_type = content_type or "application/octet-stream"
        body = requested_path.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", f"{content_type}; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "same-origin")
        self.send_header(
            "Content-Security-Policy",
            "default-src 'self'; img-src 'self' data: blob:; style-src 'self'; "
            "script-src 'self'; connect-src 'self'; object-src 'none'; "
            "base-uri 'self'; frame-ancestors 'none'",
        )
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if not self.has_same_origin():
            return

        path = urlsplit(self.path).path
        if path == "/api/enquiries":
            self.create_enquiry()
        elif path == "/api/signup":
            self.signup()
        elif path == "/api/login":
            self.login()
        elif path == "/api/logout":
            self.logout()
        else:
            self.send_json(404, {"error": "That API route does not exist."})

    def do_PATCH(self):
        if not self.has_same_origin():
            return
        path = urlsplit(self.path).path
        match = re.fullmatch(r"/api/admin/enquiries/([0-9]+)/status", path)
        if match:
            self.update_enquiry_status(int(match.group(1)))
            return
        self.send_json(404, {"error": "That API route does not exist."})

    def require_admin(self):
        try:
            user = self.current_user()
        except sqlite3.Error:
            self.log_app_error("Could not verify staff access from SQLite.")
            self.send_json(500, {"error": "We could not verify your access. Please retry."})
            return None
        if user is None:
            self.send_json(401, {"error": "Sign in with a staff account to continue."})
            return None
        if user["role"] != "admin":
            self.send_json(403, {"error": "This page is available to staff only."})
            return None
        return user

    def list_enquiries(self):
        if self.require_admin() is None:
            return
        try:
            with database() as connection:
                enquiries = connection.execute(
                    """
                    SELECT id, full_name, email, topic, message, status, created_at
                    FROM enquiries
                    ORDER BY id DESC
                    """
                ).fetchall()
                counts = {
                    row["status"]: row["count"]
                    for row in connection.execute(
                        "SELECT status, COUNT(*) AS count FROM enquiries GROUP BY status"
                    )
                }
        except sqlite3.Error:
            self.log_app_error("Could not read the enquiry inbox from SQLite.")
            self.send_json(500, {"error": "We could not load the enquiry inbox. Please retry."})
            return

        self.send_json(
            200,
            {
                "enquiries": [
                    {
                        "id": row["id"],
                        "name": row["full_name"],
                        "email": row["email"],
                        "topic": row["topic"],
                        "message": row["message"],
                        "status": row["status"],
                        "createdAt": row["created_at"],
                    }
                    for row in enquiries
                ],
                "counts": {
                    "total": len(enquiries),
                    "new": counts.get("new", 0),
                    "inProgress": counts.get("in-progress", 0),
                    "resolved": counts.get("resolved", 0),
                },
            },
        )

    def list_students(self):
        if self.require_admin() is None:
            return
        try:
            with database() as connection:
                students = connection.execute(
                    """
                    SELECT full_name, email, created_at
                    FROM users
                    WHERE role = 'student'
                    ORDER BY id DESC
                    """
                ).fetchall()
        except sqlite3.Error:
            self.log_app_error("Could not read the student directory from SQLite.")
            self.send_json(500, {"error": "We could not load student accounts. Please retry."})
            return
        self.send_json(
            200,
            {
                "students": [
                    {
                        "name": row["full_name"],
                        "email": row["email"],
                        "createdAt": row["created_at"],
                    }
                    for row in students
                ]
            },
        )

    def update_enquiry_status(self, enquiry_id):
        if self.require_admin() is None:
            return
        payload = self.read_json()
        if payload is None:
            return
        status = payload.get("status")
        if not isinstance(status, str) or status not in ENQUIRY_STATUSES:
            self.send_json(400, {"error": "Choose a valid enquiry status."})
            return

        try:
            with database() as connection:
                cursor = connection.execute(
                    "UPDATE enquiries SET status = ? WHERE id = ?",
                    (status, enquiry_id),
                )
        except sqlite3.Error:
            self.log_app_error("Could not update an enquiry status in SQLite.")
            self.send_json(500, {"error": "We could not update that enquiry. Please retry."})
            return
        if cursor.rowcount == 0:
            self.send_json(404, {"error": "That enquiry could not be found."})
            return
        self.send_json(200, {"message": "Enquiry status updated.", "status": status})

    def create_enquiry(self):
        payload = self.read_json()
        if payload is None:
            return

        full_name = payload.get("name")
        email = payload.get("email")
        topic = payload.get("topic")
        message = payload.get("message")
        if (
            not isinstance(full_name, str)
            or not 2 <= len(full_name.strip()) <= 100
            or not FULL_NAME_PATTERN.fullmatch(full_name.strip())
        ):
            self.send_json(
                400,
                {"error": "Enter a 2 to 100 character name using letters and common name separators."},
            )
            return
        if (
            not isinstance(email, str)
            or len(email.strip()) > 254
            or not EMAIL_PATTERN.fullmatch(email.strip())
        ):
            self.send_json(400, {"error": "Enter a valid email address."})
            return
        if not isinstance(topic, str) or topic not in ALLOWED_TOPICS:
            self.send_json(400, {"error": "Choose one of the listed enquiry topics."})
            return
        if not isinstance(message, str) or not 10 <= len(message.strip()) <= 2000:
            self.send_json(400, {"error": "Your message must be 10 to 2,000 characters."})
            return

        try:
            with database() as connection:
                cursor = connection.execute(
                    """
                    INSERT INTO enquiries (full_name, email, topic, message)
                    VALUES (?, ?, ?, ?)
                    """,
                    (full_name.strip(), email.strip().lower(), topic, message.strip()),
                )
        except sqlite3.Error:
            self.log_app_error("Could not save an enquiry to SQLite.")
            self.send_json(500, {"error": "We could not save your enquiry. Please retry."})
            return

        self.send_json(
            201,
            {
                "message": "Your enquiry was received and saved.",
                "reference": cursor.lastrowid,
            },
        )

    def signup(self):
        payload = self.read_json()
        if payload is None:
            return

        full_name = payload.get("name")
        email = payload.get("email")
        password = payload.get("password")
        if not isinstance(full_name, str) or not 2 <= len(full_name.strip()) <= 80:
            self.send_json(400, {"error": "Enter a name between 2 and 80 characters."})
            return
        if (
            not isinstance(email, str)
            or len(email.strip()) > 254
            or not EMAIL_PATTERN.fullmatch(email.strip())
        ):
            self.send_json(400, {"error": "Enter a valid email address."})
            return
        if not isinstance(password, str) or not 10 <= len(password) <= 128:
            self.send_json(400, {"error": "Use a password between 10 and 128 characters."})
            return

        salt = secrets.token_bytes(16)
        digest = password_digest(password, salt)
        try:
            with database() as connection:
                cursor = connection.execute(
                    """
                    INSERT INTO users (full_name, email, password_salt, password_hash)
                    VALUES (?, ?, ?, ?)
                    """,
                    (full_name.strip(), email.strip().lower(), salt, digest),
                )
                user_id = cursor.lastrowid
        except sqlite3.IntegrityError:
            self.send_json(409, {"error": "An account already uses that email."})
            return
        except sqlite3.Error:
            self.log_app_error("Could not create an account in SQLite.")
            self.send_json(500, {"error": "We could not create your account. Please retry."})
            return

        try:
            token = self.create_session(user_id)
        except sqlite3.Error:
            self.log_app_error("Could not create a session after account signup.")
            self.send_json(500, {"error": "Your account was created, but sign-in failed. Please sign in."})
            return
        self.send_json(
            201,
            {"message": "Your account is ready."},
            [self.set_session_cookie(token)],
        )

    def login(self):
        payload = self.read_json()
        if payload is None:
            return

        email = payload.get("email")
        password = payload.get("password")
        if (
            not isinstance(email, str)
            or len(email.strip()) > 254
            or not isinstance(password, str)
            or not 1 <= len(password) <= 128
        ):
            self.send_json(400, {"error": "Enter your email and password."})
            return
        try:
            with database() as connection:
                user = connection.execute(
                    """
                    SELECT id, password_salt, password_hash, role, full_name, email
                    FROM users WHERE email = ?
                    """,
                    (email.strip().lower(),),
                ).fetchone()
        except sqlite3.Error:
            self.log_app_error("Could not look up an account in SQLite.")
            self.send_json(500, {"error": "We could not sign you in. Please retry."})
            return
        if user is None or not hmac.compare_digest(
            password_digest(password, user["password_salt"]), user["password_hash"]
        ):
            self.send_json(401, {"error": "The email or password is incorrect."})
            return

        try:
            token = self.create_session(user["id"])
        except sqlite3.Error:
            self.log_app_error("Could not create a session after login.")
            self.send_json(500, {"error": "We could not sign you in. Please retry."})
            return
        self.send_json(
            200,
            {
                "message": "You are signed in.",
                "user": {
                    "name": user["full_name"],
                    "email": user["email"],
                    "role": user["role"],
                },
            },
            [self.set_session_cookie(token)],
        )

    def logout(self):
        cookie = SimpleCookie()
        cookie.load(self.headers.get("Cookie", ""))
        session_cookie = cookie.get("session")
        if session_cookie is not None:
            token_hash = hashlib.sha256(session_cookie.value.encode("utf-8")).hexdigest()
            try:
                with database() as connection:
                    connection.execute(
                        "DELETE FROM sessions WHERE token_hash = ?", (token_hash,)
                    )
            except sqlite3.Error:
                self.log_app_error("Could not delete the session from SQLite.")
                self.send_json(500, {"error": "We could not sign you out. Please retry."})
                return
        self.send_json(200, {"message": "You are signed out."}, [self.clear_session_cookie()])

    def log_app_error(self, message):
        self.log_message("ERROR: %s", message)


def main():
    initialize_database()
    port = int(os.environ.get("PORT", "8765"))
    if not 1024 <= port <= 65535:
        raise ValueError("PORT must be between 1024 and 65535.")
    if sys.argv[1:] == ["--create-admin"]:
        full_name = input("Staff full name: ")
        email = input("Staff email: ")
        password = getpass("Admin password (12+ characters): ")
        confirmation = getpass("Confirm admin password: ")
        if password != confirmation:
            raise SystemExit("Passwords do not match.")
        try:
            create_admin(full_name, email, password)
        except (ValueError, sqlite3.IntegrityError) as error:
            raise SystemExit(str(error)) from error
        print(f"Staff account created for {email.strip().lower()}.")
        print(f"Sign in at http://127.0.0.1:{port}/login")
        return
    server = ThreadingHTTPServer(("127.0.0.1", port), SiteHandler)
    print(f"Serving the campus site at http://127.0.0.1:{port}")
    print(f"SQLite data file: {DATABASE_PATH}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping the local site server.")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
