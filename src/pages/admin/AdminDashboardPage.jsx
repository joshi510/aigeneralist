import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  AlertTriangle,
  DollarSign,
  Package,
  ShoppingCart,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatCard from '../../components/admin/StatCard';
import Badge from '../../components/common/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function AdminDashboardPage() {
  const products = useSelector((state) => state.products.items);
  const orders = useSelector((state) => state.orders.items);
  const customers = useSelector((state) => state.orders.customers);
  const analytics = useSelector((state) => state.orders.analytics);

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + (o.status !== 'Cancelled' ? o.total : 0), 0),
    [orders]
  );
  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= 10).sort((a, b) => a.stock - b.stock),
    [products]
  );
  const topProducts = useMemo(
    () => [...products].sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0)).slice(0, 5),
    [products]
  );

  const orderStatusCounts = useMemo(() => {
    const map = {};
    orders.forEach((o) => {
      map[o.status] = (map[o.status] || 0) + 1;
    });
    return Object.entries(map);
  }, [orders]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Store performance, revenue trends, and inventory health at a glance.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(totalRevenue)}
          trend="+15.4%"
          subtitle="Gross merchandise value"
          icon={DollarSign}
        />
        <StatCard
          title="Total Orders"
          value={orders.length}
          subtitle={`${orders.filter((o) => o.status === 'Pending').length} awaiting processing`}
          icon={ShoppingCart}
        />
        <StatCard
          title="Total Customers"
          value={customers.length}
          subtitle="Registered accounts"
          icon={Users}
        />
        <StatCard
          title="Total Products"
          value={products.length}
          subtitle={`${lowStockProducts.length} low-stock alerts`}
          icon={Package}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-surface p-6 lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Revenue Overview</h2>
              <p className="text-xs text-slate-500">6-month revenue trajectory</p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.monthlyRevenue}>
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f172a" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#0f172a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(val) => formatCurrency(val)} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#0f172a"
                  strokeWidth={2}
                  fill="url(#revFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-6 lg:col-span-5 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Weekly Sales</h2>
            <p className="text-xs text-slate-500">Daily sales volume (Mon–Sun)</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.dailySales}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(val) => formatCurrency(val)} />
                <Bar dataKey="sales" fill="#0f172a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Order Statistics + Low Stock + Top Products */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card-surface p-6 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-medium text-slate-600 hover:text-slate-900">
              Manage orders
            </Link>
          </div>

          <div className="flex flex-wrap gap-2 pb-2">
            {orderStatusCounts.map(([status, count]) => (
              <Badge key={status} tone="neutral">
                {status}: {count}
              </Badge>
            ))}
          </div>

          <div className="divide-y divide-slate-100">
            {orders.slice(0, 5).map((order) => (
              <div key={order.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-semibold text-slate-900">{order.id}</p>
                  <p className="text-xs text-slate-500">
                    {order.customerName} · {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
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
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(order.total)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="card-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Top-Selling Products</h2>
              <Link to="/admin/products" className="text-xs font-medium text-slate-600 hover:text-slate-900">
                View catalog
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {topProducts.map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div className="min-w-0 pr-3">
                    <p className="truncate font-medium text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">{p.soldCount} units sold</p>
                  </div>
                  <span className="font-semibold text-slate-900">{formatCurrency(p.price)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 text-base font-semibold text-slate-900">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                Low-Stock Alerts
              </h2>
              <Link to="/admin/inventory" className="text-xs font-medium text-slate-600 hover:text-slate-900">
                Update stock
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {lowStockProducts.slice(0, 4).map((p) => (
                <div key={p.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="truncate font-medium text-slate-900 pr-3">{p.name}</span>
                  <Badge tone={p.stock <= 4 ? 'danger' : 'warning'}>{p.stock} left</Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
