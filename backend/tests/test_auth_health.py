"""Login rate limit and the health route. Standard library only (no extra packages):

    cd backend && python -m unittest discover -s tests -v

Needs the app's own requirements installed (as in the Docker image). The route functions are called
directly with stand-in requests, so no database or network is needed.
"""
import asyncio
import os
import time
import unittest
from types import SimpleNamespace

# Settings for the imports below (test values only, never real ones)
os.environ.setdefault("MONGODB_URI", "mongodb://localhost:1/unused")
os.environ.setdefault("HOST_PASSWORD", "test-password-123")
os.environ.setdefault("JWT_SECRET", "t" * 40)

from fastapi import HTTPException  # noqa: E402
from starlette.requests import Request  # noqa: E402

from app.config import get_settings  # noqa: E402
from app.routers import auth  # noqa: E402


def make_request(peer: str = "10.0.0.1", forwarded: str | None = None, app=None) -> Request:
    headers = [(b"x-forwarded-for", forwarded.encode())] if forwarded else []
    scope = {"type": "http", "method": "POST", "path": "/", "headers": headers, "client": (peer, 1234)}
    if app is not None:
        scope["app"] = app
    return Request(scope)


def run(coro):
    return asyncio.run(coro)


class LoginTests(unittest.TestCase):
    def setUp(self):
        auth._failures.clear()
        self.settings = get_settings()

    def attempt(self, password: str, request: Request):
        body = auth.LoginRequest(username=self.settings.host_username, password=password)
        return run(auth.login(body, request, self.settings))

    def test_correct_credentials_give_a_token(self):
        res = self.attempt(self.settings.host_password, make_request())
        self.assertTrue(res.access_token)

    def test_wrong_password_is_401(self):
        with self.assertRaises(HTTPException) as cm:
            self.attempt("wrong-password", make_request())
        self.assertEqual(cm.exception.status_code, 401)
        self.assertEqual(cm.exception.detail, "Incorrect username or password")

    def test_password_whitespace_is_not_ignored(self):
        with self.assertRaises(HTTPException) as cm:
            self.attempt(self.settings.host_password + " ", make_request())
        self.assertEqual(cm.exception.status_code, 401)

    def test_client_ip_comes_from_x_forwarded_for(self):
        req = make_request(peer="10.0.0.9", forwarded="203.0.113.5, 76.76.21.1")
        self.assertEqual(auth._client_ip(req), "203.0.113.5")
        self.assertEqual(auth._client_ip(make_request(peer="10.0.0.9")), "10.0.0.9")

    def test_one_visitors_failures_do_not_lock_out_another_behind_the_same_proxy(self):
        # Every browser reaches the API through the same proxy address (the peer)
        for _ in range(auth._MAX_FAILURES):
            with self.assertRaises(HTTPException):
                self.attempt("wrong-password", make_request(peer="10.0.0.1", forwarded="198.51.100.7"))
        with self.assertRaises(HTTPException) as cm:
            self.attempt("wrong-password", make_request(peer="10.0.0.1", forwarded="198.51.100.7"))
        self.assertEqual(cm.exception.status_code, 429)
        self.assertIn("Retry-After", cm.exception.headers)
        # The host, on another IP behind the same proxy, can still sign in
        res = self.attempt(self.settings.host_password, make_request(peer="10.0.0.1", forwarded="203.0.113.5"))
        self.assertTrue(res.access_token)

    def test_rate_limit_still_applies_with_a_correct_password_once_locked(self):
        req = lambda: make_request(forwarded="198.51.100.8")  # noqa: E731
        for _ in range(auth._MAX_FAILURES):
            with self.assertRaises(HTTPException):
                self.attempt("wrong-password", req())
        with self.assertRaises(HTTPException) as cm:
            self.attempt(self.settings.host_password, req())
        self.assertEqual(cm.exception.status_code, 429)

    def test_overall_cap_when_the_ip_keeps_changing(self):
        for i in range(auth._MAX_FAILURES_ALL):
            with self.assertRaises(HTTPException) as cm:
                self.attempt("wrong-password", make_request(forwarded=f"192.0.2.{i % 250}"))
            self.assertEqual(cm.exception.status_code, 401)
        with self.assertRaises(HTTPException) as cm:
            self.attempt("wrong-password", make_request(forwarded="192.0.2.251"))
        self.assertEqual(cm.exception.status_code, 429)


class FakeDb:
    def __init__(self, behaviour):
        self.behaviour = behaviour

    async def command(self, name):
        assert name == "ping"
        if self.behaviour == "ok":
            return {"ok": 1}
        if self.behaviour == "slow":
            await asyncio.sleep(10)
        raise RuntimeError("database unavailable")


class HealthTests(unittest.TestCase):
    def health(self, behaviour):
        from app.main import health

        app = SimpleNamespace(state=SimpleNamespace(db=FakeDb(behaviour)))
        return run(health(make_request(app=app)))

    def test_database_up(self):
        self.assertEqual(self.health("ok"), {"status": "ok", "database": True})

    def test_database_down_is_still_ok_with_database_false(self):
        self.assertEqual(self.health("error"), {"status": "ok", "database": False})

    def test_slow_database_times_out_after_about_two_seconds(self):
        start = time.monotonic()
        self.assertEqual(self.health("slow"), {"status": "ok", "database": False})
        self.assertLess(time.monotonic() - start, 4)


if __name__ == "__main__":
    unittest.main()
