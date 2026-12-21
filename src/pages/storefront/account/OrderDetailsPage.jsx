import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowLeft, CheckCircle2, Truck } from 'lucide-react';
import Badge from '../../../components/common/Badge';
import SmartImage from '../../../components/common/SmartImage';
import EmptyState from '../../../components/common/EmptyState';
import { formatCurrency, formatDate } from '../../../utils/formatters';

const TRACKING_STEPS = ['Confirmed', 'Processing', 'Shipped', 'Delivered'];

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const orders = useSelector((state) => state.orders.items);
  const order = orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <EmptyState
        title="Order not found"
        description="We could not locate that order reference."
      />
    );
  }

  const currentStepIdx =
    order.status === 'Pending'
      ? 0
      : TRACKING_STEPS.indexOf(order.status) === -1
      ? 0
      : TRACKING_STEPS.indexOf(order.status);

  return (
    <div className="space-y-6">
      <Link
        to="/account/orders"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Orders
      </Link>

      <div className="card-surface p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Order {order.id}</h2>
            <p className="text-xs text-slate-500">
              Placed on {formatDate(order.createdAt)} · {order.paymentMethod} ({order.paymentStatus})
            </p>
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
        </div>

        {/* Order Tracking */}
        {order.status !== 'Cancelled' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                <Truck className="h-4 w-4" />
                Order Tracking ({order.shippingMethod})
              </span>
              {order.trackingNumber && <span>Tracking #: {order.trackingNumber}</span>}
            </div>

            <div className="grid grid-cols-4 gap-2">
              {TRACKING_STEPS.map((step, idx) => {
                const completed = idx <= currentStepIdx;
                return (
                  <div key={step} className="space-y-2">
                    <div
                      className={`h-2 rounded-full ${
                        completed ? 'bg-slate-900' : 'bg-slate-200'
                      }`}
                    />
                    <div className="flex items-center gap-1 text-xs">
                      {completed && <CheckCircle2 className="h-3.5 w-3.5 text-slate-900 shrink-0" />}
                      <span
                        className={
                          completed ? 'font-semibold text-slate-900' : 'text-slate-400'
                        }
                      >
                        {step}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Line Items */}
        <div className="divide-y divide-slate-100 border-t border-slate-100 pt-2">
          {order.items.map((item, idx) => (
            <div key={`${item.sku}-${idx}`} className="flex items-center gap-4 py-3.5">
              <SmartImage
                src={item.image}
                alt={item.name}
                className="h-14 w-14 rounded-lg object-cover border border-slate-100 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">
                  {item.variantName} · Qty {item.quantity}
                </p>
              </div>
              <span className="text-sm font-semibold text-slate-900">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        {/* Summary & Shipping Address */}
        <div className="grid gap-6 border-t border-slate-100 pt-5 sm:grid-cols-2 text-sm">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Shipping Address
            </h3>
            <p className="mt-2 font-medium text-slate-900">{order.shippingAddress?.fullName}</p>
            <p className="text-xs text-slate-600">{order.shippingAddress?.street}</p>
            <p className="text-xs text-slate-600">
              {order.shippingAddress?.city}, {order.shippingAddress?.state}{' '}
              {order.shippingAddress?.postalCode}
            </p>
            <p className="text-xs text-slate-500">{order.shippingAddress?.phone}</p>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount</span>
                <span>-{formatCurrency(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span>{order.shipping === 0 ? 'Free' : formatCurrency(order.shipping)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Tax</span>
              <span>{formatCurrency(order.tax)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-semibold text-slate-900">
              <span>Total</span>
              <span>{formatCurrency(order.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
