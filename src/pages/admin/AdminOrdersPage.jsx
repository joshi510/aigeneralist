import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import DataTable from '../../components/admin/DataTable';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import SmartImage from '../../components/common/SmartImage';
import { fetchAdminAnalytics, updateOrderStatusAsync } from '../../redux/slices/ordersSlice';
import { ORDER_STATUSES } from '../../utils/constants';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function AdminOrdersPage() {
  const dispatch = useDispatch();
  const orders = useSelector((state) => state.orders.items);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const handleStatusChange = async (orderId, status) => {
    const res = await dispatch(updateOrderStatusAsync({ orderId, status }));
    if (updateOrderStatusAsync.fulfilled.match(res)) {
      dispatch(fetchAdminAnalytics());
      toast.success(`Order ${orderId} marked ${status}`);
    } else {
      toast.error(res.payload || 'Unable to update order status');
    }
  };

  const columns = [
    {
      key: 'id',
      header: 'Order ID',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.id}</p>
          <p className="text-xs text-slate-500">{formatDate(row.createdAt)}</p>
        </div>
      ),
    },
    {
      key: 'customerName',
      header: 'Customer',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900">{row.customerName}</p>
          <p className="text-xs text-slate-500">{row.customerEmail}</p>
        </div>
      ),
    },
    {
      key: 'paymentStatus',
      header: 'Payment',
      render: (row) => (
        <div>
          <Badge tone={row.paymentStatus === 'Paid' ? 'success' : row.paymentStatus === 'Refunded' ? 'danger' : 'warning'}>
            {row.paymentStatus}
          </Badge>
          <p className="mt-0.5 text-[11px] text-slate-500">{row.paymentMethod}</p>
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      render: (row) => <span className="font-semibold text-slate-900">{formatCurrency(row.total)}</span>,
    },
    {
      key: 'status',
      header: 'Order Status',
      render: (row) => (
        <select
          value={row.status}
          onChange={(e) => handleStatusChange(row.id, e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-slate-900 focus:outline-none"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      ),
    },
    {
      key: 'actions',
      header: 'Details',
      render: (row) => (
        <button
          type="button"
          onClick={() => setSelectedOrderId(row.id)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <Eye className="h-3.5 w-3.5" />
          View
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Order Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Inspect customer orders, payment status, and update fulfillment stages.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
        >
          <option value="All">All Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <DataTable columns={columns} data={filtered} />

      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrderId(null)}
        title={`Order Details — ${selectedOrder?.id || ''}`}
        maxWidth="max-w-2xl"
      >
        {selectedOrder && (
          <div className="space-y-5 text-sm">
            <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Customer
                </p>
                <p className="mt-1 font-semibold text-slate-900">{selectedOrder.customerName}</p>
                <p className="text-xs text-slate-600">{selectedOrder.customerEmail}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Shipping Address
                </p>
                <p className="mt-1 text-xs text-slate-700">{selectedOrder.shippingAddress?.street}</p>
                <p className="text-xs text-slate-700">
                  {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state}{' '}
                  {selectedOrder.shippingAddress?.postalCode}
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl px-4">
              {selectedOrder.items.map((item, idx) => (
                <div key={`${item.sku}-${idx}`} className="flex items-center gap-3 py-3">
                  <SmartImage
                    src={item.image}
                    alt={item.name}
                    className="h-11 w-11 rounded-lg object-cover border border-slate-100"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-medium text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.variantName} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-600">Update Status:</span>
                <select
                  value={selectedOrder.status}
                  onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-900"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Total Amount</p>
                <p className="text-lg font-semibold text-slate-900">
                  {formatCurrency(selectedOrder.total)}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
