import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { wishlistService } from '../../services/wishlistService';
import { STORAGE_KEYS } from '../../utils/constants';
import { loadFromStorage, saveToStorage } from '../../utils/storage';

const persistedWishlist = loadFromStorage(STORAGE_KEYS.WISHLIST, []);

export const loadServerWishlist = createAsyncThunk(
  'wishlist/loadServer',
  async (_, { getState, rejectWithValue }) => {
    try {
      const localIds = getState().wishlist.items.map((i) => i.id);
      if (localIds.length > 0) {
        const data = await wishlistService.syncWishlist(localIds);
        return data.items || [];
      }
      const data = await wishlistService.getWishlist();
      return data.items || [];
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const toggleWishlistAsync = createAsyncThunk(
  'wishlist/toggleServer',
  async (product, { getState, dispatch }) => {
    dispatch(toggleWishlist(product));
    if (getState().auth.customer.isAuthenticated) {
      try {
        const data = await wishlistService.toggleWishlist(product.id);
        return data.items || null;
      } catch {
        return null;
      }
    }
    return null;
  }
);

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    items: Array.isArray(persistedWishlist) ? persistedWishlist : [],
    loading: false,
    error: null,
  },
  reducers: {
    toggleWishlist(state, action) {
      const product = action.payload;
      const exists = state.items.some((i) => i.id === product.id);
      if (exists) {
        state.items = state.items.filter((i) => i.id !== product.id);
      } else {
        state.items.unshift(product);
      }
      saveToStorage(STORAGE_KEYS.WISHLIST, state.items);
    },
    removeFromWishlist(state, action) {
      state.items = state.items.filter((i) => i.id !== action.payload);
      saveToStorage(STORAGE_KEYS.WISHLIST, state.items);
    },
    clearWishlist(state) {
      state.items = [];
      saveToStorage(STORAGE_KEYS.WISHLIST, state.items);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadServerWishlist.fulfilled, (state, action) => {
        state.items = action.payload;
        saveToStorage(STORAGE_KEYS.WISHLIST, state.items);
      })
      .addCase(toggleWishlistAsync.fulfilled, (state, action) => {
        if (action.payload) {
          state.items = action.payload;
          saveToStorage(STORAGE_KEYS.WISHLIST, state.items);
        }
      });
  },
});

export const { toggleWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
