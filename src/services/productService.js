import apiClient from './apiClient';

export const productService = {
  async getProducts(params = {}) {
    const data = await apiClient.get('/products', { params });
    return data.items || [];
  },

  async getAdminProducts(params = {}) {
    const data = await apiClient.get('/admin/products', { params, authScope: 'admin' });
    return data.items || [];
  },

  getProductBySlug(slug) {
    return apiClient.get(`/products/${slug}`);
  },

  createProduct(payload) {
    return apiClient.post('/admin/products', payload, { authScope: 'admin' });
  },

  updateProduct(id, payload) {
    return apiClient.put(`/admin/products/${id}`, payload, { authScope: 'admin' });
  },

  updateProductStock(id, stock) {
    return apiClient.patch(`/admin/products/${id}/stock`, { stock }, { authScope: 'admin' });
  },

  deleteProduct(id) {
    return apiClient.delete(`/admin/products/${id}`, { authScope: 'admin' });
  },
};
