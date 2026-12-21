import http.cookiejar
import json
import sqlite3
import tempfile
import threading
import unittest
from contextlib import closing
from http.server import ThreadingHTTPServer
from urllib.error import HTTPError
from urllib.request import HTTPCookieProcessor, Request, build_opener
from pathlib import Path

import server


class QuietSiteHandler(server.SiteHandler):
    def log_message(self, _format, *_args):
        pass


class SiteApiTests(unittest.TestCase):
    def setUp(self):
        self.temporary_directory = tempfile.TemporaryDirectory()
        self.old_database_dir = server.DATABASE_DIR
        self.old_database_path = server.DATABASE_PATH
        server.DATABASE_DIR = Path(self.temporary_directory.name)
        server.DATABASE_PATH = server.DATABASE_DIR / "test.sqlite3"
        server.initialize_database()

        self.http_server = ThreadingHTTPServer(("127.0.0.1", 0), QuietSiteHandler)
        self.server_thread = threading.Thread(
            target=self.http_server.serve_forever, daemon=True
        )
        self.server_thread.start()
        self.base_url = f"http://127.0.0.1:{self.http_server.server_port}"
        self.cookie_jar = http.cookiejar.CookieJar()
        self.opener = build_opener(HTTPCookieProcessor(self.cookie_jar))

    def tearDown(self):
        self.http_server.shutdown()
        self.http_server.server_close()
        self.server_thread.join(timeout=3)
        server.DATABASE_DIR = self.old_database_dir
        server.DATABASE_PATH = self.old_database_path
        self.temporary_directory.cleanup()

    def request_json(self, path, payload=None, opener=None, origin=None):
        headers = {}
        if origin:
            headers["Origin"] = origin
        data = None
        method = "GET"
        if payload is not None:
            headers["Content-Type"] = "application/json"
            data = json.dumps(payload).encode("utf-8")
            method = "POST"
        request = Request(
            self.base_url + path,
            data=data,
            headers=headers,
            method=method,
        )
        try:
            with (opener or self.opener).open(request) as response:
                return response.status, json.loads(response.read())
        except HTTPError as error:
            return error.code, json.loads(error.read())

    def test_localhost_dev_origin_allows_login_but_rejects_external_origin(self):
        status, _ = self.request_json(
            "/api/signup",
            {
                "name": "Alex Student",
                "email": "alex@example.test",
                "password": "a-strong-password",
                "confirmPassword": "a-strong-password",
            },
            origin="http://localhost:3000",
        )
        self.assertEqual(status, 201)

        status, response = self.request_json(
            "/api/login",
            {"email": "alex@example.test", "password": "a-strong-password"},
            origin="http://localhost:3000",
        )
        self.assertEqual(status, 200)
        self.assertEqual(response["user"]["email"], "alex@example.test")

        status, response = self.request_json(
            "/api/login",
            {"email": "alex@example.test", "password": "a-strong-password"},
            origin="http://untrusted.example",
        )
        self.assertEqual(status, 403)
        self.assertIn("origin", response["error"].lower())

    def test_enquiry_is_persisted_and_invalid_enquiry_is_rejected(self):
        status, response = self.request_json(
            "/api/enquiries",
            {
                "name": "Alex Student",
                "email": "alex@example.test",
                "topic": "engineering",
                "message": "I would like to know about engineering.",
            },
        )
        self.assertEqual(status, 201)
        self.assertEqual(response["reference"], 1)

        with closing(sqlite3.connect(server.DATABASE_PATH)) as connection:
            saved_message = connection.execute(
                "SELECT message FROM enquiries WHERE id = ?",
                (response["reference"],),
            ).fetchone()[0]
        self.assertEqual(saved_message, "I would like to know about engineering.")

        status, response = self.request_json(
            "/api/enquiries",
            {
                "name": "A",
                "email": "not-an-email",
                "topic": "unknown",
                "message": "short",
            },
        )
        self.assertEqual(status, 400)
        self.assertIn("name", response["error"].lower())

        status, response = self.request_json(
            "/api/enquiries",
            {
                "name": "Alex123",
                "email": "alex@example.test",
                "topic": "engineering",
                "message": "I would like to know about engineering.",
            },
        )
        self.assertEqual(status, 400)
        self.assertIn("name", response["error"].lower())

    def test_signup_login_session_and_logout(self):
        status, _ = self.request_json(
            "/api/signup",
            {
                "name": "Alex Student",
                "email": "alex@example.test",
                "password": "a-strong-password",
                "confirmPassword": "a-strong-password",
            },
        )
        self.assertEqual(status, 201)
        status, response = self.request_json("/api/session")
        self.assertEqual(status, 200)
        self.assertEqual(response["user"]["name"], "Alex Student")

        status, _ = self.request_json(
            "/api/signup",
            {
                "name": "Another Student",
                "email": "alex@example.test",
                "password": "a-strong-password",
            },
        )
        self.assertEqual(status, 409)

        self.request_json("/api/logout", payload={})
        status, _ = self.request_json("/api/session")
        self.assertEqual(status, 401)

        status, _ = self.request_json(
            "/api/login",
            {"email": "alex@example.test", "password": "a-strong-password"},
        )
        self.assertEqual(status, 200)
        status, _ = self.request_json("/api/session")
        self.assertEqual(status, 200)

    def test_invalid_credentials_do_not_create_a_session(self):
        self.request_json(
            "/api/signup",
            {
                "name": "Alex Student",
                "email": "alex@example.test",
                "password": "a-strong-password",
            },
        )
        other_opener = build_opener(HTTPCookieProcessor(http.cookiejar.CookieJar()))
        status, _ = self.request_json(
            "/api/login",
            {"email": "alex@example.test", "password": "wrong-password"},
            opener=other_opener,
        )
        self.assertEqual(status, 401)
        status, _ = self.request_json("/api/session", opener=other_opener)
        self.assertEqual(status, 401)

    def test_staff_inbox_is_role_protected_and_status_updates_persist(self):
        self.request_json(
            "/api/enquiries",
            {
                "name": "Prospective Student",
                "email": "prospective@example.test",
                "topic": "engineering",
                "message": "I would like to ask about the engineering programme.",
            },
        )
        self.request_json(
            "/api/signup",
            {
                "name": "Student Account",
                "email": "student@example.test",
                "password": "a-strong-password",
            },
        )
        status, _ = self.request_json("/api/admin/enquiries")
        self.assertEqual(status, 403)

        server.create_admin("Office Manager", "staff@example.test", "a-strong-admin-password")
        admin_opener = build_opener(HTTPCookieProcessor(http.cookiejar.CookieJar()))
        status, response = self.request_json(
            "/api/login",
            {"email": "staff@example.test", "password": "a-strong-admin-password"},
            opener=admin_opener,
        )
        self.assertEqual(status, 200)
        self.assertEqual(response["user"]["role"], "admin")

        status, response = self.request_json("/api/admin/students", opener=admin_opener)
        self.assertEqual(status, 200)
        self.assertEqual([student["email"] for student in response["students"]], ["student@example.test"])

        status, response = self.request_json("/api/admin/enquiries", opener=admin_opener)
        self.assertEqual(status, 200)
        self.assertEqual(response["counts"]["new"], 1)
        enquiry = response["enquiries"][0]
        self.assertEqual(enquiry["name"], "Prospective Student")
        self.assertEqual(enquiry["email"], "prospective@example.test")
        self.assertEqual(enquiry["topic"], "engineering")
        self.assertEqual(
            enquiry["message"],
            "I would like to ask about the engineering programme.",
        )
        enquiry_id = enquiry["id"]

        request = Request(
            f"{self.base_url}/api/admin/enquiries/{enquiry_id}/status",
            data=json.dumps({"status": "resolved"}).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="PATCH",
        )
        with admin_opener.open(request) as response:
            self.assertEqual(response.status, 200)

        status, response = self.request_json("/api/admin/enquiries", opener=admin_opener)
        self.assertEqual(status, 200)
        self.assertEqual(response["counts"]["resolved"], 1)
        self.assertEqual(response["enquiries"][0]["status"], "resolved")


if __name__ == "__main__":
    unittest.main()
