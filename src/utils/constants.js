export const STORAGE_KEYS = {
  CART: 'atelier_cart_v1',
  WISHLIST: 'atelier_wishlist_v1',
  CUSTOMER_AUTH: 'atelier_customer_auth_v1',
  ADMIN_AUTH: 'atelier_admin_auth_v1',
  CUSTOMER_ADDRESSES: 'atelier_customer_addresses_v1',
  RECENTLY_VIEWED: 'atelier_recently_viewed_v1',
};

export const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const PAYMENT_STATUSES = ['Paid', 'Pending', 'Failed', 'Refunded'];

export const SHIPPING_METHODS = [
  {
    id: 'standard',
    name: 'Standard Delivery',
    description: '3–5 business days',
    price: 9.99,
    freeThreshold: 150,
  },
  {
    id: 'express',
    name: 'Express Air',
    description: '1–2 business days',
    price: 19.99,
    freeThreshold: null,
  },
  {
    id: 'priority',
    name: 'Same-Day Courier',
    description: 'Delivered today before 9 PM',
    price: 29.99,
    freeThreshold: null,
  },
];

export const PAYMENT_METHODS = [
  {
    id: 'card',
    name: 'Credit / Debit Card',
    description: 'Visa, Mastercard, American Express',
  },
  {
    id: 'wallet',
    name: 'Digital Wallet',
    description: 'Apple Pay, Google Pay, or Shop Pay',
  },
  {
    id: 'cod',
    name: 'Cash on Delivery',
    description: 'Pay in cash when your order arrives',
  },
];

export const TAX_RATE = 0.08;

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating-desc', label: 'Highest Rated' },
  { value: 'bestselling', label: 'Best Selling' },
];
