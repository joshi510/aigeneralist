import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  searchQuery: '',
  category: 'all',
  brands: [],
  minPrice: 0,
  maxPrice: 500,
  minRating: 0,
  inStockOnly: false,
  sortBy: 'featured',
  page: 1,
  perPage: 9,
};

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
      state.page = 1;
    },
    setCategoryFilter(state, action) {
      state.category = action.payload;
      state.page = 1;
    },
    toggleBrandFilter(state, action) {
      const brand = action.payload;
      if (state.brands.includes(brand)) {
        state.brands = state.brands.filter((b) => b !== brand);
      } else {
        state.brands.push(brand);
      }
      state.page = 1;
    },
    setPriceRange(state, action) {
      state.minPrice = action.payload.min ?? 0;
      state.maxPrice = action.payload.max ?? 500;
      state.page = 1;
    },
    setMinRating(state, action) {
      state.minRating = action.payload;
      state.page = 1;
    },
    setInStockOnly(state, action) {
      state.inStockOnly = action.payload;
      state.page = 1;
    },
    setSortBy(state, action) {
      state.sortBy = action.payload;
      state.page = 1;
    },
    setPage(state, action) {
      state.page = action.payload;
    },
    resetFilters() {
      return initialState;
    },
  },
});

export const {
  setSearchQuery,
  setCategoryFilter,
  toggleBrandFilter,
  setPriceRange,
  setMinRating,
  setInStockOnly,
  setSortBy,
  setPage,
  resetFilters,
} = filtersSlice.actions;

export default filtersSlice.reducer;
