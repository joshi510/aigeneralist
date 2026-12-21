import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { cartService } from '../../services/cartService';
import { STORAGE_KEYS } from '../../utils/constants';
import { loadFromStorage, saveToStorage } from '../../utils/storage';

const persistedCart = loadFromStorage(STORAGE_KEYS.CART, {
  items: [],
  appliedCoupon: null,
  shippingMethodId: 'standard',
});

const persistCart = (state) => {
  saveToStorage(STORAGE_KEYS.CART, {
    items: state.items,
    appliedCoupon: state.appliedCoupon,
    shippingMethodId: state.shippingMethodId,
  });
};

export const loadServerCart = createAsyncThunk(
  'cart/loadServer',
  async (_, { getState, rejectWithValue }) => {
    try {
      const localItems = getState().cart.items;
      if (localItems.length > 0) {
        const data = await cartService.syncCart(localItems);
        return data.items || [];
      }
      const data = await cartService.getCart();
      return data.items || [];
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const syncCartToServer = createAsyncThunk(
  'cart/syncServer',
  async (_, { getState }) => {
    const { auth, cart } = getState();
    if (!auth.customer.isAuthenticated) return null;
    try {
      const data = await cartService.syncCart(cart.items);
      return data.items || [];
    } catch {
      return null;
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: persistedCart.items || [],
    appliedCoupon: persistedCart.appliedCoupon || null,
    shippingMethodId: persistedCart.shippingMethodId || 'standard',
    loading: false,
    error: null,
  },
  reducers: {
    addToCart(state, action) {
      const { product, variant, quantity = 1 } = action.payload;
      const variantId = variant?.id || 'default';
      const maxStock = variant?.stock ?? product.stock ?? 99;
      const existing = state.items.find(
        (item) => item.productId === product.id && item.variantId === variantId
      );

      if (existing) {
        existing.quantity = Math.min(maxStock, existing.quantity + quantity);
      } else {
        state.items.push({
          key: `${product.id}_${variantId}`,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          brand: product.brand,
          image: product.images?.[0] || '',
          variantId,
          variantName: variant?.name || 'Standard',
          sku: variant?.sku || product.sku,
          price: variant?.price ?? product.price,
          maxStock,
          quantity: Math.min(maxStock, Math.max(1, quantity)),
        });
      }
      persistCart(state);
    },
    updateCartQuantity(state, action) {
      const { key, quantity } = action.payload;
      const item = state.items.find((i) => i.key === key);
      if (!item) return;
      if (quantity <= 0) {
        state.items = state.items.filter((i) => i.key !== key);
      } else {
        item.quantity = Math.min(item.maxStock || 99, quantity);
      }
      persistCart(state);
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((i) => i.key !== action.payload);
      persistCart(state);
    },
    applyCoupon(state, action) {
      state.appliedCoupon = action.payload;
      persistCart(state);
    },
    removeCoupon(state) {
      state.appliedCoupon = null;
      persistCart(state);
    },
    setShippingMethod(state, action) {
      state.shippingMethodId = action.payload;
      persistCart(state);
    },
    clearCart(state) {
      state.items = [];
      state.appliedCoupon = null;
      state.shippingMethodId = 'standard';
      persistCart(state);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadServerCart.fulfilled, (state, action) => {
        state.items = action.payload;
        persistCart(state);
      })
      .addCase(syncCartToServer.fulfilled, (state, action) => {
        if (action.payload) {
          state.items = action.payload;
          persistCart(state);
        }
      });
  },
});

export const {
  addToCart,
  updateCartQuantity,
  removeFromCart,
  applyCoupon,
  removeCoupon,
  setShippingMethod,
  clearCart,
} = cartSlice.actions;

export default cartSlice.reducer;
