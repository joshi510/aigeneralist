import apiClient from './apiClient';

export const reviewService = {
  getReviews(productId) {
    return apiClient.get('/reviews', { params: productId ? { product_id: productId } : {} });
  },

  createReview(payload) {
    return apiClient.post('/reviews', payload);
  },

  getAdminReviews(status) {
    return apiClient.get('/admin/reviews', {
      params: status && status !== 'All' ? { status } : {},
      authScope: 'admin',
    });
  },

  updateReviewStatus(reviewId, status) {
    return apiClient.patch(
      `/admin/reviews/${reviewId}/status`,
      { status },
      { authScope: 'admin' }
    );
  },

  subscribeNewsletter(email) {
    return apiClient.post('/newsletter/subscribe', { email });
  },

  submitContact(payload) {
    return apiClient.post('/contact', payload);
  },
};
