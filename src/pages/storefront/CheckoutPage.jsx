import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { CheckCircle2, CreditCard, MapPin, Plus, ShieldCheck, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import Button from '../../components/common/Button';
import FormInput from '../../components/common/FormInput';
import SmartImage from '../../components/common/SmartImage';
import EmptyState from '../../components/common/EmptyState';
import { addCustomerAddressAsync } from '../../redux/slices/authSlice';
import { applyCoupon, clearCart, removeCoupon, setShippingMethod } from '../../redux/slices/cartSlice';
import { placeOrder } from '../../redux/slices/ordersSlice';
import { decrementStockAfterOrder, fetchProducts } from '../../redux/slices/productsSlice';
import { couponService } from '../../services/couponService';
import { calculateOrderTotals } from '../../utils/calculations';
import { PAYMENT_METHODS, SHIPPING_METHODS } from '../../utils/constants';
import { formatCurrency } from '../../utils/formatters';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, addresses } = useSelector((state) => state.auth.customer);
  const { items, appliedCoupon, shippingMethodId } = useSelector((state) => state.cart);
  const orderLoading = useSelector((state) => state.orders.loading);

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0] || null;
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddr?.id || '');
  const [showNewAddressForm, setShowNewAddressForm] = useState(addresses.length === 0);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [couponInput, setCouponInput] = useState('');
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '4242 •••• •••• 4242',
    expiry: '08/29',
    cvc: '342',
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      label: 'Home',
      fullName: user?.name || '',
      phone: user?.phone || '',
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'United States',
    },
  });

  const totals = calculateOrderTotals({
    items,
    coupon: appliedCoupon,
    shippingMethodId,
  });

  if (items.length === 0) {
    return (
      <div className="container-page py-12">
        <EmptyState
          title="No items in checkout"
          description="Add products to your cart before proceeding to checkout."
          actionLabel="Browse Products"
          onAction={() => navigate('/products')}
        />
      </div>
    );
  }

  const handleAddAddress = async (values) => {
    const res = await dispatch(
      addCustomerAddressAsync({ ...values, isDefault: addresses.length === 0 })
    );
    if (addCustomerAddressAsync.fulfilled.match(res)) {
      const updatedList = res.payload;
      if (updatedList?.length) {
        setSelectedAddressId(updatedList[updatedList.length - 1].id);
      }
      setShowNewAddressForm(false);
      toast.success('Shipping address saved');
    } else {
      toast.error(res.payload || 'Unable to save address.');
    }
  };

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    try {
      const found = await couponService.validateCoupon(code, totals.subtotal);
      dispatch(applyCoupon(found));
      setCouponInput('');
      toast.success(`Coupon ${found.code} applied`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handlePlaceOrder = async () => {
    const chosenAddress =
      addresses.find((a) => a.id === selectedAddressId) || addresses[0];
    if (!chosenAddress) {
      toast.error('Please add or select a shipping address.');
      setShowNewAddressForm(true);
      return;
    }

    const selectedPayment =
      PAYMENT_METHODS.find((m) => m.id === paymentMethod) || PAYMENT_METHODS[0];

    const payload = {
      shippingAddress: {
        fullName: chosenAddress.fullName,
        phone: chosenAddress.phone,
        street: chosenAddress.street,
        city: chosenAddress.city,
        state: chosenAddress.state,
        postalCode: chosenAddress.postalCode,
        country: chosenAddress.country || 'United States',
      },
      shippingMethodId,
      paymentMethod: selectedPayment.name,
      couponCode: appliedCoupon?.code || null,
      items: items.map((i) => ({
        productId: i.productId,
        variantId: i.variantId,
        variantName: i.variantName,
        quantity: i.quantity,
      })),
    };

    const res = await dispatch(placeOrder(payload));
    if (placeOrder.fulfilled.match(res)) {
      dispatch(decrementStockAfterOrder(payload.items));
      dispatch(fetchProducts());
      dispatch(clearCart());
      toast.success('Order placed successfully');
      navigate(`/order-success/${res.payload.id}`, { state: { order: res.payload } });
    } else {
      toast.error(res.payload || 'Unable to place order.');
    }
  };

  return (
    <div className="container-page py-8 lg:py-12 space-y-8">
      <Breadcrumbs items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />

      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
          Checkout
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Complete your shipping, delivery method, and simulated payment review.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          {/* 1. Shipping Address */}
          <section className="card-surface p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-5 w-5 text-slate-900" />
                <h2 className="text-base font-semibold text-slate-900">1. Shipping Address</h2>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setShowNewAddressForm((v) => !v)}
              >
                <Plus className="h-3.5 w-3.5" />
                {showNewAddressForm ? 'Cancel' : 'Add New Address'}
              </Button>
            </div>

            {addresses.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2">
                {addresses.map((addr) => {
                  const active = (selectedAddressId || addresses[0]?.id) === addr.id;
                  return (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`rounded-xl border p-4 text-left transition ${
                        active
                          ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          {addr.label || 'Address'}
                        </span>
                        {active && <CheckCircle2 className="h-4 w-4 text-slate-900" />}
                      </div>
                      <p className="mt-1.5 text-sm font-semibold text-slate-900">{addr.fullName}</p>
                      <p className="mt-0.5 text-xs text-slate-600">{addr.street}</p>
                      <p className="text-xs text-slate-600">
                        {addr.city}, {addr.state} {addr.postalCode}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">{addr.phone}</p>
                    </button>
                  );
                })}
              </div>
            )}

            {showNewAddressForm && (
              <form
                onSubmit={handleSubmit(handleAddAddress)}
                className="grid gap-4 border-t border-slate-200 pt-5 sm:grid-cols-2"
              >
                <FormInput
                  label="Address Label"
                  placeholder="Home or Office"
                  {...register('label', { required: 'Label is required' })}
                  error={errors.label?.message}
                />
                <FormInput
                  label="Full Name"
                  {...register('fullName', { required: 'Full name is required' })}
                  error={errors.fullName?.message}
                />
                <FormInput
                  label="Phone Number"
                  {...register('phone', { required: 'Phone is required' })}
                  error={errors.phone?.message}
                />
                <FormInput
                  label="Country"
                  {...register('country', { required: 'Country is required' })}
                  error={errors.country?.message}
                />
                <div className="sm:col-span-2">
                  <FormInput
                    label="Street Address"
                    placeholder="742 Evergreen Terrace, Apt 4B"
                    {...register('street', { required: 'Street address is required' })}
                    error={errors.street?.message}
                  />
                </div>
                <FormInput
                  label="City"
                  {...register('city', { required: 'City is required' })}
                  error={errors.city?.message}
                />
                <div className="grid grid-cols-2 gap-3">
                  <FormInput
                    label="State"
                    {...register('state', { required: 'State is required' })}
                    error={errors.state?.message}
                  />
                  <FormInput
                    label="Postal Code"
                    {...register('postalCode', { required: 'Postal code is required' })}
                    error={errors.postalCode?.message}
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end">
                  <Button type="submit" size="sm">
                    Save Address
                  </Button>
                </div>
              </form>
            )}
          </section>

          {/* 2. Shipping Method */}
          <section className="card-surface p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Truck className="h-5 w-5 text-slate-900" />
              <h2 className="text-base font-semibold text-slate-900">2. Shipping Method</h2>
            </div>

            <div className="space-y-3">
              {SHIPPING_METHODS.map((method) => {
                const isFree =
                  method.freeThreshold &&
                  totals.subtotal - totals.discount >= method.freeThreshold;
                const active = shippingMethodId === method.id;
                return (
                  <label
                    key={method.id}
                    className={`flex items-center justify-between rounded-xl border p-4 cursor-pointer transition ${
                      active ? 'border-slate-900 bg-slate-50' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shippingMethod"
                        checked={active}
                        onChange={() => dispatch(setShippingMethod(method.id))}
                        className="h-4 w-4 accent-slate-900"
                      />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{method.name}</p>
                        <p className="text-xs text-slate-500">{method.description}</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-slate-900">
                      {isFree ? 'Free' : formatCurrency(method.price)}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          {/* 3. Payment Method (Simulated) */}
          <section className="card-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <CreditCard className="h-5 w-5 text-slate-900" />
                <h2 className="text-base font-semibold text-slate-900">3. Payment Method</h2>
              </div>
              <span className="text-xs text-slate-500 inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Simulated Secure Checkout
              </span>
            </div>

            <div className="space-y-3">
              {PAYMENT_METHODS.map((method) => {
                const active = paymentMethod === method.id;
                return (
                  <label
                    key={method.id}
                    className={`flex items-start gap-3 rounded-xl border p-4 cursor-pointer transition ${
                      active ? 'border-slate-900 bg-slate-50' : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={active}
                      onChange={() => setPaymentMethod(method.id)}
                      className="mt-0.5 h-4 w-4 accent-slate-900"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{method.name}</p>
                      <p className="text-xs text-slate-500">{method.description}</p>
                    </div>
                  </label>
                );
              })}
            </div>

            {paymentMethod === 'card' && (
              <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <FormInput
                    label="Card Number (Test Mode)"
                    value={cardDetails.cardNumber}
                    onChange={(e) =>
                      setCardDetails((p) => ({ ...p, cardNumber: e.target.value }))
                    }
                  />
                </div>
                <FormInput
                  label="Expiry Date"
                  value={cardDetails.expiry}
                  onChange={(e) => setCardDetails((p) => ({ ...p, expiry: e.target.value }))}
                />
                <FormInput
                  label="Security Code"
                  value={cardDetails.cvc}
                  onChange={(e) => setCardDetails((p) => ({ ...p, cvc: e.target.value }))}
                />
              </div>
            )}
          </section>
        </div>

        {/* Order Review Sidebar */}
        <aside className="lg:col-span-4">
          <div className="card-surface p-6 space-y-5 sticky top-24">
            <h2 className="text-base font-semibold text-slate-900">Order Review</h2>

            <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.key} className="flex items-center gap-3 py-3">
                  <SmartImage
                    src={item.image}
                    alt={item.name}
                    className="h-12 w-12 rounded-lg object-cover border border-slate-100 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-slate-900">{item.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {item.variantName} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-900">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex gap-2 border-t border-slate-200 pt-4">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Coupon code"
                className="input-field py-2 uppercase"
              />
              <Button type="button" variant="secondary" size="sm" onClick={handleApplyCoupon}>
                Apply
              </Button>
            </div>
            {appliedCoupon && (
              <div className="flex items-center justify-between text-xs text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2">
                <span>Applied: {appliedCoupon.code}</span>
                <button
                  type="button"
                  onClick={() => dispatch(removeCoupon())}
                  className="underline font-medium"
                >
                  Remove
                </button>
              </div>
            )}

            <div className="space-y-2 border-t border-slate-200 pt-4 text-sm">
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
                <span>Tax (8%)</span>
                <span>{formatCurrency(totals.tax)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-semibold text-slate-900">
                <span>Total Payable</span>
                <span>{formatCurrency(totals.total)}</span>
              </div>
            </div>

            <Button
              size="lg"
              loading={orderLoading}
              onClick={handlePlaceOrder}
              className="w-full"
            >
              Place Order ({formatCurrency(totals.total)})
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}
