import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Heart, MapPin, Package, ShoppingBag } from 'lucide-react';
import Badge from '../../../components/common/Badge';
import { formatCurrency, formatDate } from '../../../utils/formatters';

export default function AccountDashboardPage() {
  const { user, addresses } = useSelector((state) => state.auth.customer);
  const orders = useSelector((state) => state.orders.items);
  const wishlist = useSelector((state) => state.wishlist.items);
  const cartItems = useSelector((state) => state.cart.items);

  const customerOrders = orders.filter(
    (o) => o.customerId === user?.id || o.customerEmail === user?.email
  );
  const displayOrders = customerOrders;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total Orders', value: displayOrders.length, icon: Package, to: '/account/orders' },
          { label: 'Saved Addresses', value: addresses.length, icon: MapPin, to: '/account/addresses' },
          { label: 'Wishlist Items', value: wishlist.length, icon: Heart, to: '/account/wishlist' },
          {
            label: 'Cart Items',
            value: cartItems.reduce((s, i) => s + i.quantity, 0),
            icon: ShoppingBag,
            to: '/cart',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              to={stat.to}
              className="card-surface p-5 flex items-center justify-between hover:border-slate-300 transition"
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">{stat.value}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                <Icon className="h-5 w-5" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="card-surface p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Recent Orders</h2>
          <Link to="/account/orders" className="text-xs font-medium text-slate-600 hover:text-slate-900">
            View all orders
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {displayOrders.slice(0, 3).map((order) => (
            <div
              key={order.id}
              className="flex flex-wrap items-center justify-between gap-4 py-3.5 text-sm"
            >
              <div>
                <Link
                  to={`/account/orders/${order.id}`}
                  className="font-semibold text-slate-900 hover:underline"
                >
                  {order.id}
                </Link>
                <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>
              </div>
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
              <span className="font-semibold text-slate-900">{formatCurrency(order.total)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
