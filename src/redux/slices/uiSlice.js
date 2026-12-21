import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    mobileMenuOpen: false,
    adminSidebarOpen: false,
    newsletterSubscribed: false,
  },
  reducers: {
    setMobileMenuOpen(state, action) {
      state.mobileMenuOpen = action.payload;
    },
    setAdminSidebarOpen(state, action) {
      state.adminSidebarOpen = action.payload;
    },
    setNewsletterSubscribed(state, action) {
      state.newsletterSubscribed = action.payload;
    },
  },
});

export const {
  setMobileMenuOpen,
  setAdminSidebarOpen,
  setNewsletterSubscribed,
} = uiSlice.actions;

export default uiSlice.reducer;
