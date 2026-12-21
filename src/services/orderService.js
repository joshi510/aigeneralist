import apiClient from './apiClient';

export const orderService = {
  getOrders() {
    return apiClient.get('/orders');
  },

  getOrderById(orderId) {
    return apiClient.get(`/orders/${orderId}`);
  },

  createOrder(orderPayload) {
    return apiClient.post('/orders', orderPayload);
  },

  getAdminOrders(status) {
    return apiClient.get('/admin/orders', {
      params: status && status !== 'All' ? { status } : {},
      authScope: 'admin',
    });
  },

  updateOrderStatus(orderId, status) {
    return apiClient.patch(
      `/admin/orders/${orderId}/status`,
      { status },
      { authScope: 'admin' }
    );
  },
};
