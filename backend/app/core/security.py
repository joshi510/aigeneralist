from datetime import datetime, timedelta, timezone
from typing import Literal
import jwt
from fastapi import Response
from pwdlib import PasswordHash

from app.core.config import get_settings

password_hasher = PasswordHash.recommended()

AuthScope = Literal["customer", "admin"]

COOKIE_NAMES: dict[AuthScope, dict[str, str]] = {
    "customer": {
        "access": "atelier_customer_access",
        "refresh": "atelier_customer_refresh",
    },
    "admin": {
        "access": "atelier_admin_access",
        "refresh": "atelier_admin_refresh",
    },
}


def hash_password(password: str) -> str:
    return password_hasher.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return password_hasher.verify(plain_password, hashed_password)


def create_token(
    subject: str,
    scope: AuthScope,
    token_type: Literal["access", "refresh"],
    role: str,
    expires_delta: timedelta,
) -> str:
    settings = get_settings()
    now = datetime.now(timezone.utc)
    payload = {
        "sub": subject,
        "scope": scope,
        "type": token_type,
        "role": role,
        "iat": now,
        "exp": now + expires_delta,
    }
    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def create_token_pair(user_id: str, scope: AuthScope, role: str) -> tuple[str, str]:
    settings = get_settings()
    access = create_token(
        subject=user_id,
        scope=scope,
        token_type="access",
        role=role,
        expires_delta=timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES),
    )
    refresh = create_token(
        subject=user_id,
        scope=scope,
        token_type="refresh",
        role=role,
        expires_delta=timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS),
    )
    return access, refresh


def decode_token(token: str) -> dict:
    settings = get_settings()
    return jwt.decode(
        token,
        settings.JWT_SECRET_KEY,
        algorithms=[settings.JWT_ALGORITHM],
    )


def set_auth_cookies(
    response: Response,
    scope: AuthScope,
    access_token: str,
    refresh_token: str,
) -> None:
    settings = get_settings()
    names = COOKIE_NAMES[scope]

    response.set_cookie(
        key=names["access"],
        value=access_token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
    )
    response.set_cookie(
        key=names["refresh"],
        value=refresh_token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
        path="/",
    )


def clear_auth_cookies(response: Response, scope: AuthScope) -> None:
    settings = get_settings()
    names = COOKIE_NAMES[scope]
    for cookie_key in (names["access"], names["refresh"]):
        response.delete_cookie(
            key=cookie_key,
            httponly=True,
            secure=settings.COOKIE_SECURE,
            samesite=settings.COOKIE_SAMESITE,
            path="/",
        )
