from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.middleware.auth import get_current_customer
from app.models.user import User
from app.schemas.auth import (
    AddressCreate,
    AddressOut,
    AddressUpdate,
    ChangePasswordRequest,
    ProfileUpdateRequest,
    UserOut,
)
from app.schemas.engagement import MessageResponse
from app.services.auth_service import AuthService

router = APIRouter(prefix="/customer", tags=["Customer Account"])


@router.put("/profile", response_model=UserOut)
def update_profile(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    return AuthService(db).update_profile(current_user, payload)


@router.post("/change-password", response_model=MessageResponse)
def change_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    AuthService(db).change_password(current_user, payload)
    return MessageResponse(message="Password updated successfully.")


@router.get("/addresses", response_model=list[AddressOut])
def list_addresses(
    current_user: User = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    return AuthService(db).list_addresses(current_user.id)


@router.post("/addresses", response_model=AddressOut, status_code=201)
def create_address(
    payload: AddressCreate,
    current_user: User = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    return AuthService(db).create_address(current_user.id, payload)


@router.put("/addresses/{address_id}", response_model=AddressOut)
def update_address(
    address_id: str,
    payload: AddressUpdate,
    current_user: User = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    return AuthService(db).update_address(current_user.id, address_id, payload)


@router.delete("/addresses/{address_id}", response_model=MessageResponse)
def delete_address(
    address_id: str,
    current_user: User = Depends(get_current_customer),
    db: Session = Depends(get_db),
):
    AuthService(db).delete_address(current_user.id, address_id)
    return MessageResponse(message="Address deleted.")
