import apiClient from './apiClient';

export const authService = {
  loginCustomer(credentials) {
    return apiClient.post('/auth/customer/login', credentials);
  },

  registerCustomer(payload) {
    return apiClient.post('/auth/customer/register', payload);
  },

  logoutCustomer() {
    return apiClient.post('/auth/customer/logout');
  },

  getCustomerMe() {
    return apiClient.get('/auth/customer/me');
  },

  forgotPassword(email) {
    return apiClient.post('/auth/customer/forgot-password', { email });
  },

  resetPassword({ token, password }) {
    return apiClient.post('/auth/customer/reset-password', { token, password });
  },

  updateProfile(profileData) {
    return apiClient.put('/customer/profile', profileData);
  },

  changePassword({ currentPassword, newPassword }) {
    return apiClient.post('/customer/change-password', {
      currentPassword,
      newPassword,
    });
  },

  listAddresses() {
    return apiClient.get('/customer/addresses');
  },

  createAddress(payload) {
    return apiClient.post('/customer/addresses', payload);
  },

  updateAddress(id, payload) {
    return apiClient.put(`/customer/addresses/${id}`, payload);
  },

  deleteAddress(id) {
    return apiClient.delete(`/customer/addresses/${id}`);
  },

  loginAdmin(credentials) {
    return apiClient.post('/auth/admin/login', credentials, { authScope: 'admin' });
  },

  logoutAdmin() {
    return apiClient.post('/auth/admin/logout', {}, { authScope: 'admin' });
  },

  getAdminMe() {
    return apiClient.get('/auth/admin/me', { authScope: 'admin' });
  },
};
