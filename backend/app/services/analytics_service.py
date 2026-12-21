from collections import defaultdict
from sqlalchemy.orm import Session

from app.repositories.catalog_repo import CategoryRepository, ProductRepository
from app.repositories.order_repo import OrderRepository
from app.repositories.user_repo import UserRepository


class AnalyticsService:
    def __init__(self, db: Session):
        self.db = db
        self.order_repo = OrderRepository(db)
        self.prod_repo = ProductRepository(db)
        self.cat_repo = CategoryRepository(db)
        self.user_repo = UserRepository(db)

    def get_dashboard_analytics(self) -> dict:
        orders = self.order_repo.list_all()
        products, _ = self.prod_repo.list_filtered(include_drafts=True, per_page=500)
        categories = self.cat_repo.list_all()
        customers = self.user_repo.list_customers()

        valid_orders = [o for o in orders if o.status != "Cancelled"]
        total_revenue = round(sum(float(o.total) for o in valid_orders), 2)

        month_buckets: dict[str, dict] = defaultdict(lambda: {"revenue": 0.0, "orders": 0})
        day_buckets: dict[str, dict] = defaultdict(lambda: {"sales": 0.0, "orders": 0})

        for o in valid_orders:
            m_label = o.created_at.strftime("%b")
            d_label = o.created_at.strftime("%a")
            month_buckets[m_label]["revenue"] += float(o.total)
            month_buckets[m_label]["orders"] += 1
            day_buckets[d_label]["sales"] += float(o.total)
            day_buckets[d_label]["orders"] += 1

        monthly_revenue = [
            {"month": m, "revenue": round(v["revenue"], 2), "orders": v["orders"]}
            for m, v in month_buckets.items()
        ]
        daily_sales = [
            {"day": d, "sales": round(v["sales"], 2), "orders": v["orders"]}
            for d, v in day_buckets.items()
        ]

        category_dist = []
        for cat in categories:
            cat_products = [p for p in products if p.category_id == cat.id]
            est_rev = sum(float(p.price) * (p.sold_count or 0) for p in cat_products)
            est_orders = sum((p.sold_count or 0) for p in cat_products)
            category_dist.append(
                {
                    "name": cat.name,
                    "revenue": round(est_rev, 2),
                    "orders": est_orders,
                }
            )

        return {
            "summary": {
                "totalRevenue": total_revenue,
                "totalOrders": len(orders),
                "totalCustomers": len(customers),
                "totalProducts": len(products),
            },
            "monthlyRevenue": monthly_revenue,
            "dailySales": daily_sales,
            "categoryDistribution": category_dist,
        }
