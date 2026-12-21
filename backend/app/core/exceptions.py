import logging
from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

logger = logging.getLogger("atelier.exceptions")


class AppException(Exception):
    def __init__(self, detail: str, status_code: int = 400, code: str = "BAD_REQUEST"):
        self.detail = detail
        self.status_code = status_code
        self.code = code
        super().__init__(detail)


class NotFoundException(AppException):
    def __init__(self, detail: str = "Resource not found."):
        super().__init__(detail=detail, status_code=status.HTTP_404_NOT_FOUND, code="NOT_FOUND")


class UnauthorizedException(AppException):
    def __init__(self, detail: str = "Authentication required."):
        super().__init__(
            detail=detail, status_code=status.HTTP_401_UNAUTHORIZED, code="UNAUTHORIZED"
        )


class ForbiddenException(AppException):
    def __init__(self, detail: str = "You do not have permission to perform this action."):
        super().__init__(detail=detail, status_code=status.HTTP_403_FORBIDDEN, code="FORBIDDEN")


class ConflictException(AppException):
    def __init__(self, detail: str = "Resource already exists."):
        super().__init__(detail=detail, status_code=status.HTTP_409_CONFLICT, code="CONFLICT")


class BadRequestException(AppException):
    def __init__(self, detail: str = "Invalid request."):
        super().__init__(detail=detail, status_code=status.HTTP_400_BAD_REQUEST, code="BAD_REQUEST")


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppException)
    async def handle_app_exception(_request: Request, exc: AppException) -> JSONResponse:
        return JSONResponse(
            status_code=exc.status_code,
            content={"detail": exc.detail, "code": exc.code},
        )

    @app.exception_handler(RequestValidationError)
    async def handle_validation_exception(
        _request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        errors = exc.errors()
        first_msg = errors[0].get("msg", "Validation error") if errors else "Validation error"
        return JSONResponse(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            content={"detail": first_msg, "code": "VALIDATION_ERROR", "errors": errors},
        )

    @app.exception_handler(Exception)
    async def handle_unexpected_exception(_request: Request, exc: Exception) -> JSONResponse:
        logger.exception("Unhandled server exception: %s", exc)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "Internal server error.", "code": "INTERNAL_ERROR"},
        )
