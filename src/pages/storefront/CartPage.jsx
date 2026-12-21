import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import SmartImage from '../../components/common/SmartImage';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import {
  applyCoupon,
  removeCoupon,
  removeFromCart,
  setShippingMethod,
  syncCartToServer,
  updateCartQuantity,
} from '../../redux/slices/cartSlice';
import { couponService } from '../../services/couponService';
import { calculateOrderTotals } from '../../utils/calculations';
import { SHIPPING_METHODS } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';

export default function CartPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { items, appliedCoupon, shippingMethodId } = useSelector((state) => state.cart);
  const [couponCode, setCouponCode] = useState('');

  const totals = calculateOrderTotals({
    items,
    coupon: appliedCoupon,
    shippingMethodId,
  });

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    const trimmed = couponCode.trim().toUpperCase();
    if (!trimmed) return;
    try {
      const found = await couponService.validateCoupon(trimmed, totals.subtotal);
      dispatch(applyCoupon(found));
      setCouponCode('');
      toast.success(`Coupon ${found.code} applied`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container-page py-12 space-y-6">
        <Breadcrumbs items={[{ label: 'Cart' }]} />
        <EmptyState
          icon={ShoppingBag}
          title="Your shopping cart is empty"
          description="Looks like you haven't added any essentials yet. Explore our latest collection."
          actionLabel="Start Shopping"
          onAction={() => navigate('/products')}
        />
      </div>
    );
  }

  return (
    <div className="container-page py-8 lg:py-12 space-y-8">
      <Breadcrumbs items={[{ label: 'Shopping Cart' }]} />

      <div className="flex items-end justify-between border-b border-slate-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
          Shopping Cart
        </h1>
        <Link to="/products" className="text-sm font-medium text-slate-600 hover:text-slate-900">
          Continue Shopping
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => (
            <div
              key={item.key}
              className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
            >
              <Link
                to={`/products/${item.slug}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-slate-50"
              >
                <SmartImage
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="flex-1 min-w-0 space-y-1">
                <p className="text-xs text-slate-500">{item.brand}</p>
                <Link
                  to={`/products/${item.slug}`}
                  className="block truncate text-sm font-semibold text-slate-900 hover:text-slate-700"
                >
                  {item.name}
                </Link>
                <p className="text-xs text-slate-500">
                  Option: {item.variantName} · SKU: {item.sku}
                </p>
                <p className="text-sm font-medium text-slate-900 pt-1">
                  {formatCurrency(item.price)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-lg border border-slate-200">
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(updateCartQuantity({ key: item.key, quantity: item.quantity - 1 }));
                      dispatch(syncCartToServer());
                    }}
                    className="p-2 text-slate-600 hover:text-slate-900"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => {
                      dispatch(updateCartQuantity({ key: item.key, quantity: item.quantity + 1 }));
                      dispatch(syncCartToServer());
                    }}
                    disabled={item.quantity >= item.maxStock}
                    className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="w-20 text-right text-sm font-semibold text-slate-900">
                  {formatCurrency(item.price * item.quantity)}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    dispatch(removeFromCart(item.key));
                    dispatch(syncCartToServer());
                    toast.success('Removed item from cart');
                  }}
                  aria-label="Remove item"
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4">
          <div className="card-surface p-6 space-y-5 sticky top-24">
            <h2 className="text-base font-semibold text-slate-900">Order Summary</h2>

            {/* Coupon */}
            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="block text-xs font-medium text-slate-600">
                Promo Code (try <span className="font-semibold text-slate-900">WELCOME10</span>)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Enter code"
                  className="input-field py-2 uppercase"
                />
                <Button type="submit" variant="secondary" size="sm">
                  Apply
                </Button>
              </div>
              {appliedCoupon && (
                <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Tag className="h-3.5 w-3.5" />
                    {appliedCoupon.code} applied
                  </span>
                  <button
                    type="button"
                    onClick={() => dispatch(removeCoupon())}
                    className="font-medium underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </form>

            {/* Shipping Estimate */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-600">
                Shipping Estimate
              </label>
              <select
                value={shippingMethodId}
                onChange={(e) => dispatch(setShippingMethod(e.target.value))}
                className="input-field py-2"
              >
                {SHIPPING_METHODS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.description}) —{' '}
                    {m.freeThreshold && totals.subtotal - totals.discount >= m.freeThreshold
                      ? 'Free'
                      : formatCurrency(m.price)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatCurrency(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount</span>
                  <span>-{formatCurrency(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span>{totals.shipping === 0 ? 'Free' : formatCurrency(totals.shipping)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Estimated Tax (8%)</span>
                <span>{formatCurrency(totals.tax)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-semibold text-slate-900">
                <span>Total</span>
                <span>{formatCurrency(totals.total)}</span>
              </div>
            </div>

            <Button size="lg" onClick={() => navigate('/checkout')} className="w-full">
              Proceed to Checkout
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
