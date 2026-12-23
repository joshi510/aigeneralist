from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.middleware.auth import get_optional_customer
from app.models.user import User
from app.schemas.engagement import ChatRequest, ChatResponse
from app.services.assistant_service import AssistantService

router = APIRouter(prefix="/assistant", tags=["Customer Assistant"])


@router.post("/chat", response_model=ChatResponse)
def chat_with_assistant(
    payload: ChatRequest,
    current_user: User | None = Depends(get_optional_customer),
    db: Session = Depends(get_db),
):
    return AssistantService(db).answer(payload.message, current_user=current_user)
