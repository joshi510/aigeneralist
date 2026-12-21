import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/admin/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { toggleCustomerStatusAsync } from '../../redux/slices/ordersSlice';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function AdminCustomersPage() {
  const dispatch = useDispatch();
  const customers = useSelector((state) => state.orders.customers);
  const orders = useSelector((state) => state.orders.items);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
    );
  }, [customers, query]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedId) || null,
    [customers, selectedId]
  );

  const customerOrders = useMemo(() => {
    if (!selectedCustomer) return [];
    return orders.filter(
      (o) =>
        o.customerId === selectedCustomer.id ||
        o.customerEmail === selectedCustomer.email
    );
  }, [orders, selectedCustomer]);

  const columns = [
    {
      key: 'name',
      header: 'Customer',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.name}</p>
          <p className="text-xs text-slate-500">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'joinedAt',
      header: 'Joined',
      render: (row) => <span className="text-xs text-slate-600">{formatDate(row.joinedAt)}</span>,
    },
    {
      key: 'ordersCount',
      header: 'Orders',
      render: (row) => <span className="text-sm text-slate-700">{row.ordersCount}</span>,
    },
    {
      key: 'totalSpent',
      header: 'Total Spent',
      render: (row) => <span className="font-semibold text-slate-900">{formatCurrency(row.totalSpent)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge tone={row.status === 'Active' ? 'success' : 'danger'}>{row.status}</Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedId(row.id)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Eye className="h-3.5 w-3.5" />
            Details
          </button>
          <button
            type="button"
            onClick={async () => {
              const res = await dispatch(toggleCustomerStatusAsync(row.id));
              if (toggleCustomerStatusAsync.fulfilled.match(res)) {
                toast.success('Customer status updated');
              } else {
                toast.error(res.payload || 'Unable to update status');
              }
            }}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {row.status === 'Active' ? 'Suspend' : 'Activate'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Customer Management
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Inspect registered customer profiles, order history, and account status.
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search customers by name or email..."
          className="input-field pl-10"
        />
      </div>

      <DataTable columns={columns} data={filtered} />

      <Modal
        isOpen={Boolean(selectedCustomer)}
        onClose={() => setSelectedId(null)}
        title={selectedCustomer ? `Customer — ${selectedCustomer.name}` : ''}
        maxWidth="max-w-xl"
      >
        {selectedCustomer && (
          <div className="space-y-5 text-sm">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900">{selectedCustomer.name}</span>
                <Badge tone={selectedCustomer.status === 'Active' ? 'success' : 'danger'}>
                  {selectedCustomer.status}
                </Badge>
              </div>
              <p className="text-xs text-slate-600">{selectedCustomer.email}</p>
              <p className="text-xs text-slate-500">{selectedCustomer.phone}</p>
              <p className="text-xs text-slate-500 pt-1">
                Joined {formatDate(selectedCustomer.joinedAt)} · Lifetime Spend{' '}
                <strong className="text-slate-900">
                  {formatCurrency(selectedCustomer.totalSpent)}
                </strong>
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Order History ({customerOrders.length})
              </h3>
              {customerOrders.length > 0 ? (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 px-4">
                  {customerOrders.map((ord) => (
                    <div key={ord.id} className="flex items-center justify-between py-3 text-xs">
                      <div>
                        <p className="font-semibold text-slate-900">{ord.id}</p>
                        <p className="text-slate-500">{formatDate(ord.createdAt)}</p>
                      </div>
                      <Badge tone={ord.status === 'Delivered' ? 'success' : 'info'}>
                        {ord.status}
                      </Badge>
                      <span className="font-semibold text-slate-900">
                        {formatCurrency(ord.total)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No recent orders recorded in this session.</p>
              )}
            </div>

            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => setSelectedId(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
