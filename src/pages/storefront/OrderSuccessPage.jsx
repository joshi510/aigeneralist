import { Link, useLocation, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CheckCircle2, Package } from 'lucide-react';
import Button from '../../components/common/Button';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function OrderSuccessPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const orders = useSelector((state) => state.orders.items);

  const order =
    location.state?.order || orders.find((o) => o.id === orderId) || orders[0];

  return (
    <div className="container-page py-14">
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 shadow-subtle space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
            Order Confirmed
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900">
            Thank you for your order!
          </h1>
          <p className="text-sm text-slate-600 max-w-md">
            Your order <span className="font-semibold text-slate-900">{order?.id || orderId}</span>{' '}
            has been received and is being prepared for dispatch.
          </p>
        </div>

        {order && (
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-3 text-xs">
              <div>
                <p className="text-slate-500">Order Date</p>
                <p className="font-semibold text-slate-900">{formatDate(order.createdAt)}</p>
              </div>
              <div>
                <p className="text-slate-500">Payment Method</p>
                <p className="font-semibold text-slate-900">{order.paymentMethod}</p>
              </div>
              <div>
                <p className="text-slate-500">Total Paid</p>
                <p className="font-semibold text-slate-900">{formatCurrency(order.total)}</p>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-3 space-y-2">
              {order.items?.map((item, idx) => (
                <div key={`${item.sku}-${idx}`} className="flex justify-between text-xs">
                  <span className="text-slate-700">
                    {item.name} ({item.variantName}) × {item.quantity}
                  </span>
                  <span className="font-medium text-slate-900">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to={`/account/orders/${order?.id || orderId}`}>
            <Button>
              <Package className="h-4 w-4" />
              Track Order
            </Button>
          </Link>
          <Link to="/products">
            <Button variant="secondary">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
