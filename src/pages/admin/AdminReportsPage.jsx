import { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import DataTable from '../../components/admin/DataTable';
import Badge from '../../components/common/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function AdminReportsPage() {
  const [activeTab, setActiveTab] = useState('sales');
  const products = useSelector((state) => state.products.items);
  const orders = useSelector((state) => state.orders.items);
  const customers = useSelector((state) => state.orders.customers);
  const analytics = useSelector((state) => state.orders.analytics);

  const tabs = [
    { id: 'sales', label: 'Sales Reports' },
    { id: 'orders', label: 'Order Reports' },
    { id: 'products', label: 'Product Reports' },
    { id: 'customers', label: 'Customer Reports' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Analytics &amp; Reports
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Detailed breakdowns across sales, fulfillment, catalog performance, and customers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'sales' && (
        <div className="space-y-6">
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Monthly Revenue vs. Order Volume
            </h2>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.categoryDistribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(val, name) => (name === 'revenue' ? formatCurrency(val) : val)} />
                  <Bar dataKey="revenue" fill="#0f172a" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <DataTable
            keyField="name"
            columns={[
              { key: 'name', header: 'Category' },
              {
                key: 'orders',
                header: 'Units / Orders',
                render: (r) => <span className="font-medium text-slate-800">{r.orders}</span>,
              },
              {
                key: 'revenue',
                header: 'Gross Revenue',
                render: (r) => (
                  <span className="font-semibold text-slate-900">{formatCurrency(r.revenue)}</span>
                ),
              },
            ]}
            data={analytics.categoryDistribution}
          />
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="card-surface p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Order Volume Trend</h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="orders" stroke="#0f172a" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <DataTable
            columns={[
              { key: 'id', header: 'Order ID' },
              { key: 'customerName', header: 'Customer' },
              {
                key: 'createdAt',
                header: 'Date',
                render: (r) => formatDate(r.createdAt),
              },
              {
                key: 'status',
                header: 'Status',
                render: (r) => <Badge tone={r.status === 'Delivered' ? 'success' : 'info'}>{r.status}</Badge>,
              },
              {
                key: 'total',
                header: 'Amount',
                render: (r) => <span className="font-semibold">{formatCurrency(r.total)}</span>,
              },
            ]}
            data={orders}
          />
        </div>
      )}

      {activeTab === 'products' && (
        <DataTable
          columns={[
            { key: 'name', header: 'Product' },
            { key: 'categoryName', header: 'Category' },
            { key: 'soldCount', header: 'Units Sold' },
            { key: 'stock', header: 'Remaining Stock' },
            {
              key: 'revenueEst',
              header: 'Est. Product Revenue',
              render: (r) => (
                <span className="font-semibold text-slate-900">
                  {formatCurrency((r.soldCount || 0) * r.price)}
                </span>
              ),
            },
          ]}
          data={[...products].sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0))}
        />
      )}

      {activeTab === 'customers' && (
        <DataTable
          columns={[
            { key: 'name', header: 'Customer' },
            { key: 'email', header: 'Email' },
            { key: 'ordersCount', header: 'Orders Placed' },
            {
              key: 'totalSpent',
              header: 'Lifetime Value',
              render: (r) => (
                <span className="font-semibold text-slate-900">{formatCurrency(r.totalSpent)}</span>
              ),
            },
            {
              key: 'status',
              header: 'Status',
              render: (r) => <Badge tone={r.status === 'Active' ? 'success' : 'danger'}>{r.status}</Badge>,
            },
          ]}
          data={customers}
        />
      )}
    </div>
  );
}
