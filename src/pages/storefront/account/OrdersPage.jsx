import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Package } from 'lucide-react';
import Badge from '../../../components/common/Badge';
import Button from '../../../components/common/Button';
import EmptyState from '../../../components/common/EmptyState';
import { formatCurrency, formatDate } from '../../../utils/formatters';

export default function OrdersPage() {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.customer.user);
  const allOrders = useSelector((state) => state.orders.items);

  const orders = allOrders.filter(
    (o) => o.customerId === user?.id || o.customerEmail === user?.email
  );
  const list = orders;

  if (list.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="No orders placed yet"
        description="Once you place an order, you can track shipments and download summaries here."
        actionLabel="Shop Now"
        onAction={() => navigate('/products')}
      />
    );
  }

  return (
    <div className="card-surface overflow-hidden">
      <div className="border-b border-slate-100 px-6 py-4">
        <h2 className="text-lg font-semibold text-slate-900">My Orders</h2>
      </div>

      <div className="divide-y divide-slate-100">
        {list.map((order) => (
          <div
            key={order.id}
            className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 hover:bg-slate-50/70"
          >
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-900">{order.id}</p>
              <p className="text-xs text-slate-500">
                Placed {formatDate(order.createdAt)} · {order.items.length}{' '}
                {order.items.length === 1 ? 'item' : 'items'}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <Badge
                tone={
                  order.status === 'Delivered'
                    ? 'success'
                    : order.status === 'Cancelled'
                    ? 'danger'
                    : 'info'
                }
              >
                {order.status}
              </Badge>
              <span className="text-sm font-semibold text-slate-900">
                {formatCurrency(order.total)}
              </span>
              <Link to={`/account/orders/${order.id}`}>
                <Button variant="secondary" size="sm">
                  View & Track
                </Button>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
