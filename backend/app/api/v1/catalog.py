from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.catalog import CategoryOut, PaginatedProductsOut, ProductOut
from app.services.catalog_service import CatalogService

router = APIRouter(tags=["Catalog"])


@router.get("/categories", response_model=list[CategoryOut])
def list_categories(
    active_only: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    return CatalogService(db).list_categories(active_only=active_only)


@router.get("/products", response_model=PaginatedProductsOut)
def list_products(
    q: str | None = Query(default=None),
    category: str | None = Query(default=None),
    brand: list[str] | None = Query(default=None),
    min_price: float | None = Query(default=None, ge=0),
    max_price: float | None = Query(default=None, ge=0),
    min_rating: float | None = Query(default=None, ge=0, le=5),
    in_stock: bool = Query(default=False),
    sort_by: str = Query(default="featured"),
    page: int = Query(default=1, ge=1),
    per_page: int = Query(default=100, ge=1, le=200),
    db: Session = Depends(get_db),
):
    items, total = CatalogService(db).list_products(
        include_drafts=False,
        q=q,
        category_slug=category,
        brands=brand,
        min_price=min_price,
        max_price=max_price,
        min_rating=min_rating,
        in_stock=in_stock,
        sort_by=sort_by,
        page=page,
        per_page=per_page,
    )
    return PaginatedProductsOut(items=items, total=total, page=page, per_page=per_page)


@router.get("/products/{slug_or_id}", response_model=ProductOut)
def get_product(slug_or_id: str, db: Session = Depends(get_db)):
    return CatalogService(db).get_product(slug_or_id)
