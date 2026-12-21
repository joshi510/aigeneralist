import jwt
from fastapi import APIRouter, Depends, Request, Response
from sqlalchemy.orm import Session

from app.core.exceptions import UnauthorizedException
from app.core.security import (
    COOKIE_NAMES,
    clear_auth_cookies,
    create_token_pair,
    decode_token,
    set_auth_cookies,
)
from app.db.session import get_db
from app.middleware.auth import get_current_admin, get_current_customer
from app.models.user import User
from app.repositories.user_repo import UserRepository
from app.schemas.auth import (
    AdminAuthResponse,
    AdminLoginRequest,
    CustomerAuthResponse,
    CustomerLoginRequest,
    CustomerRegisterRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
)
from app.schemas.engagement import MessageResponse
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/customer/register", response_model=CustomerAuthResponse, status_code=201)
def register_customer(
    payload: CustomerRegisterRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    service = AuthService(db)
    user = service.register_customer(payload)
    access, refresh = create_token_pair(user.id, "customer", user.role)
    set_auth_cookies(response, "customer", access, refresh)
    return CustomerAuthResponse(user=user, addresses=[])


@router.post("/customer/login", response_model=CustomerAuthResponse)
def login_customer(
    payload: CustomerLoginRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    service = AuthService(db)
    user = service.authenticate_customer(payload.email, payload.password)
    access, refresh = create_token_pair(user.id, "customer", user.role)
    set_auth_cookies(response, "customer", access, refresh)
    addresses = service.list_addresses(user.id)
    return CustomerAuthResponse(user=user, addresses=addresses)


@router.post("/customer/logout", response_model=MessageResponse)
def logout_customer(response: Response):
    clear_auth_cookies(response, "customer")
    return MessageResponse(message="Signed out successfully.")


@router.get("/customer/me", response_model=CustomerAuthResponse)
def get_customer_me(
    current_user: User = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    addresses = AuthService(db).list_addresses(current_user.id)
    return CustomerAuthResponse(user=current_user, addresses=addresses)


@router.post("/customer/refresh", response_model=MessageResponse)
def refresh_customer_token(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get(COOKIE_NAMES["customer"]["refresh"])
    if not token:
        raise UnauthorizedException("Refresh token missing.")
    try:
        payload = decode_token(token)
    except jwt.InvalidTokenError as exc:
        clear_auth_cookies(response, "customer")
        raise UnauthorizedException("Refresh token invalid or expired.") from exc

    if payload.get("scope") != "customer" or payload.get("type") != "refresh":
        raise UnauthorizedException("Invalid refresh token.")

    user = UserRepository(db).get_by_id(payload.get("sub", ""))
    if not user or user.status != "Active" or user.role != "customer":
        raise UnauthorizedException("Account unavailable.")

    access, refresh = create_token_pair(user.id, "customer", user.role)
    set_auth_cookies(response, "customer", access, refresh)
    return MessageResponse(message="Session refreshed.")


@router.post("/customer/forgot-password", response_model=MessageResponse)
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    AuthService(db).request_password_reset(payload.email)
    return MessageResponse(
        message=f"If an account exists for {payload.email}, password reset instructions were sent."
    )


@router.post("/customer/reset-password", response_model=MessageResponse)
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    AuthService(db).reset_password(payload.token, payload.password)
    return MessageResponse(message="Your password has been updated. You can now sign in.")


@router.post("/admin/login", response_model=AdminAuthResponse)
def login_admin(
    payload: AdminLoginRequest,
    response: Response,
    db: Session = Depends(get_db),
):
    service = AuthService(db)
    admin = service.authenticate_admin(payload.email, payload.password)
    access, refresh = create_token_pair(admin.id, "admin", admin.role)
    set_auth_cookies(response, "admin", access, refresh)
    return AdminAuthResponse(admin=admin)


@router.post("/admin/logout", response_model=MessageResponse)
def logout_admin(response: Response):
    clear_auth_cookies(response, "admin")
    return MessageResponse(message="Admin signed out.")


@router.get("/admin/me", response_model=AdminAuthResponse)
def get_admin_me(current_admin: User = Depends(get_current_admin)):
    return AdminAuthResponse(admin=current_admin)


@router.post("/admin/refresh", response_model=MessageResponse)
def refresh_admin_token(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get(COOKIE_NAMES["admin"]["refresh"])
    if not token:
        raise UnauthorizedException("Admin refresh token missing.")
    try:
        payload = decode_token(token)
    except jwt.InvalidTokenError as exc:
        clear_auth_cookies(response, "admin")
        raise UnauthorizedException("Admin session expired.") from exc

    if payload.get("scope") != "admin" or payload.get("type") != "refresh":
        raise UnauthorizedException("Invalid admin refresh token.")

    admin = UserRepository(db).get_by_id(payload.get("sub", ""))
    if not admin or admin.status != "Active" or admin.role not in ("admin", "super_admin"):
        raise UnauthorizedException("Administrator account unavailable.")

    access, refresh = create_token_pair(admin.id, "admin", admin.role)
    set_auth_cookies(response, "admin", access, refresh)
    return MessageResponse(message="Admin session refreshed.")
