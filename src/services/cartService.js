import apiClient from './apiClient';

export const cartService = {
  getCart() {
    return apiClient.get('/cart');
  },

  syncCart(items) {
    const payload = items.map((i) => ({
      productId: i.productId,
      variantId: i.variantId || 'default',
      quantity: i.quantity,
    }));
    return apiClient.put('/cart/sync', { items: payload });
  },
};
