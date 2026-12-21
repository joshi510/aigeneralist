export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCouponObject(coupon, subtotal) {
  if (!coupon) {
    return { valid: false, message: 'Invalid coupon code.' };
  }
  if (coupon.status !== 'Active') {
    return { valid: false, message: 'This coupon is currently inactive.' };
  }
  if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
    return { valid: false, message: 'This coupon has expired.' };
  }
  if (coupon.minOrderAmount && subtotal < coupon.minOrderAmount) {
    return {
      valid: false,
      message: `Minimum order of $${coupon.minOrderAmount.toFixed(2)} required for this coupon.`,
    };
  }
  return { valid: true, message: 'Coupon applied successfully.' };
}
