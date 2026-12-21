import apiClient from './apiClient';

export const couponService = {
  getCoupons() {
    return apiClient.get('/admin/coupons', { authScope: 'admin' });
  },

  validateCoupon(code, subtotal = 0) {
    return apiClient.post('/coupons/validate', { code, subtotal });
  },

  createCoupon(payload) {
    return apiClient.post('/admin/coupons', payload, { authScope: 'admin' });
  },

  updateCoupon(id, payload) {
    return apiClient.put(`/admin/coupons/${id}`, payload, { authScope: 'admin' });
  },

  deleteCoupon(id) {
    return apiClient.delete(`/admin/coupons/${id}`, { authScope: 'admin' });
  },
};
