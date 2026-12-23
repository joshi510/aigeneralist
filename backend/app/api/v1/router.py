from fastapi import APIRouter

from app.api.v1 import admin, assistant, auth, cart, catalog, customer, orders

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(customer.router)
api_router.include_router(catalog.router)
api_router.include_router(cart.router)
api_router.include_router(orders.router)
api_router.include_router(assistant.router)
api_router.include_router(admin.router)
