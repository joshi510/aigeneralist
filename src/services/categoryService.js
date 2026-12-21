import apiClient from './apiClient';

export const categoryService = {
  getCategories(activeOnly = false) {
    return apiClient.get('/categories', { params: { active_only: activeOnly } });
  },

  getAdminCategories() {
    return apiClient.get('/admin/categories', { authScope: 'admin' });
  },

  createCategory(payload) {
    return apiClient.post('/admin/categories', payload, { authScope: 'admin' });
  },

  updateCategory(id, payload) {
    return apiClient.put(`/admin/categories/${id}`, payload, { authScope: 'admin' });
  },

  deleteCategory(id) {
    return apiClient.delete(`/admin/categories/${id}`, { authScope: 'admin' });
  },
};
