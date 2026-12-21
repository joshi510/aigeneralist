import apiClient from './apiClient';

export const wishlistService = {
  getWishlist() {
    return apiClient.get('/wishlist');
  },

  syncWishlist(productIds) {
    return apiClient.put('/wishlist/sync', { productIds });
  },

  toggleWishlist(productId) {
    return apiClient.post(`/wishlist/toggle/${productId}`);
  },

  removeWishlist(productId) {
    return apiClient.delete(`/wishlist/${productId}`);
  },
};
