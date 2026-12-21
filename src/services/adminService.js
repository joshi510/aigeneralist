import apiClient from './apiClient';

export const adminService = {
  getDashboardAnalytics() {
    return apiClient.get('/admin/analytics', { authScope: 'admin' });
  },

  getCustomers() {
    return apiClient.get('/admin/customers', { authScope: 'admin' });
  },

  toggleCustomerStatus(customerId) {
    return apiClient.patch(`/admin/customers/${customerId}/status`, {}, { authScope: 'admin' });
  },
};
