import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { mockCategories } from '../../data/categories';
import { categoryService } from '../../services/categoryService';

export const fetchCategories = createAsyncThunk(
  'categories/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await categoryService.getCategories(false);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const createCategoryAsync = createAsyncThunk(
  'categories/create',
  async (payload, { rejectWithValue }) => {
    try {
      return await categoryService.createCategory(payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateCategoryAsync = createAsyncThunk(
  'categories/update',
  async ({ id, ...payload }, { rejectWithValue }) => {
    try {
      return await categoryService.updateCategory(id, payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteCategoryAsync = createAsyncThunk(
  'categories/delete',
  async (id, { rejectWithValue }) => {
    try {
      await categoryService.deleteCategory(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const categoriesSlice = createSlice({
  name: 'categories',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        if (import.meta.env.DEV && state.items.length === 0) {
          state.items = mockCategories;
        }
      })
      .addCase(createCategoryAsync.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateCategoryAsync.fulfilled, (state, action) => {
        const idx = state.items.findIndex((c) => c.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(deleteCategoryAsync.fulfilled, (state, action) => {
        state.items = state.items.filter((c) => c.id !== action.payload);
      });
  },
});

export default categoriesSlice.reducer;
