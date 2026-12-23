import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { mockProducts } from '../../data/products';
import { productService } from '../../services/productService';

export const fetchProducts = createAsyncThunk(
  'products/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      return await productService.getProducts(params);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchAdminProducts = createAsyncThunk(
  'products/fetchAdminAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      return await productService.getAdminProducts(params);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const createProductAsync = createAsyncThunk(
  'products/create',
  async (payload, { rejectWithValue }) => {
    try {
      return await productService.createProduct(payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateProductAsync = createAsyncThunk(
  'products/update',
  async ({ id, ...payload }, { rejectWithValue }) => {
    try {
      return await productService.updateProduct(id, payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateProductStockAsync = createAsyncThunk(
  'products/updateStock',
  async ({ productId, stock }, { rejectWithValue }) => {
    try {
      return await productService.updateProductStock(productId, stock);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteProductAsync = createAsyncThunk(
  'products/delete',
  async (id, { rejectWithValue }) => {
    try {
      await productService.deleteProduct(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    decrementStockAfterOrder(state, action) {
      const orderItems = action.payload || [];
      orderItems.forEach((orderItem) => {
        const product = state.items.find((p) => p.id === orderItem.productId);
        if (product) {
          product.stock = Math.max(0, product.stock - orderItem.quantity);
          product.soldCount = (product.soldCount || 0) + orderItem.quantity;
        }
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        if (import.meta.env.DEV && state.items.length === 0) {
          state.items = mockProducts;
        }
      })
      .addCase(fetchAdminProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchAdminProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createProductAsync.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateProductAsync.fulfilled, (state, action) => {
        const idx = state.items.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(updateProductStockAsync.fulfilled, (state, action) => {
        const idx = state.items.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(deleteProductAsync.fulfilled, (state, action) => {
        state.items = state.items.filter((p) => p.id !== action.payload);
      });
  },
});

export const { decrementStockAfterOrder } = productsSlice.actions;
export default productsSlice.reducer;
