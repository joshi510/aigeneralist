import jwt
from fastapi import Depends, Request
from sqlalchemy.orm import Session

from app.core.exceptions import ForbiddenException, UnauthorizedException
from app.core.security import COOKIE_NAMES, AuthScope, decode_token
from app.db.session import get_db
from app.models.user import User
from app.repositories.user_repo import UserRepository


def _extract_token(request: Request, scope: AuthScope) -> str | None:
    cookie_name = COOKIE_NAMES[scope]["access"]
    token = request.cookies.get(cookie_name)
    if token:
        return token
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        return auth_header.split(" ", 1)[1].strip()
    return None


def _resolve_user(request: Request, db: Session, scope: AuthScope) -> User:
    token = _extract_token(request, scope)
    if not token:
        raise UnauthorizedException("Authentication required.")
    try:
        payload = decode_token(token)
    except jwt.ExpiredSignatureError as exc:
        raise UnauthorizedException("Session expired. Please sign in again.") from exc
    except jwt.InvalidTokenError as exc:
        raise UnauthorizedException("Invalid authentication token.") from exc

    if payload.get("scope") != scope or payload.get("type") != "access":
        raise UnauthorizedException("Invalid token scope.")

    user = UserRepository(db).get_by_id(payload.get("sub", ""))
    if not user:
        raise UnauthorizedException("User account no longer exists.")
    if user.status != "Active":
        raise ForbiddenException("Account is suspended.")
    return user


def get_current_customer(request: Request, db: Session = Depends(get_db)) -> User:
    user = _resolve_user(request, db, "customer")
    if user.role != "customer":
        raise ForbiddenException("Customer access required.")
    return user


def get_optional_customer(request: Request, db: Session = Depends(get_db)) -> User | None:
    token = _extract_token(request, "customer")
    if not token:
        return None
    try:
        user = _resolve_user(request, db, "customer")
        return user if user.role == "customer" else None
    except Exception:
        return None


def get_current_admin(request: Request, db: Session = Depends(get_db)) -> User:
    user = _resolve_user(request, db, "admin")
    if user.role not in ("admin", "super_admin"):
        raise ForbiddenException("Administrator privileges required.")
    return user
