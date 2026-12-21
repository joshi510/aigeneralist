import { SHIPPING_METHODS, TAX_RATE } from './constants';

export function calculateSubtotal(items = []) {
  return items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);
}

export function calculateCouponDiscount(subtotal, coupon) {
  if (!coupon || subtotal <= 0) return 0;
  if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) return 0;

  if (coupon.type === 'percentage') {
    const raw = (subtotal * Number(coupon.value || 0)) / 100;
    return coupon.maxDiscount ? Math.min(raw, coupon.maxDiscount) : raw;
  }
  if (coupon.type === 'fixed') {
    return Math.min(subtotal, Number(coupon.value || 0));
  }
  return 0;
}

export function calculateShippingCost(subtotal, shippingMethodId = 'standard') {
  if (subtotal <= 0) return 0;
  const method =
    SHIPPING_METHODS.find((m) => m.id === shippingMethodId) || SHIPPING_METHODS[0];
  if (method.freeThreshold && subtotal >= method.freeThreshold) {
    return 0;
  }
  return method.price;
}

export function calculateOrderTotals({
  items = [],
  coupon = null,
  shippingMethodId = 'standard',
}) {
  const subtotal = calculateSubtotal(items);
  const discount = calculateCouponDiscount(subtotal, coupon);
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const shipping = calculateShippingCost(discountedSubtotal, shippingMethodId);
  const tax = Number((discountedSubtotal * TAX_RATE).toFixed(2));
  const total = Number((discountedSubtotal + shipping + tax).toFixed(2));

  return {
    subtotal: Number(subtotal.toFixed(2)),
    discount: Number(discount.toFixed(2)),
    shipping: Number(shipping.toFixed(2)),
    tax,
    total,
  };
}
