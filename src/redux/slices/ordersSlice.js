import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { adminService } from '../../services/adminService';
import { couponService } from '../../services/couponService';
import { orderService } from '../../services/orderService';
import { reviewService } from '../../services/reviewService';

export const fetchCustomerOrders = createAsyncThunk(
  'orders/fetchCustomer',
  async (_, { rejectWithValue }) => {
    try {
      return await orderService.getOrders();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchAdminOrders = createAsyncThunk(
  'orders/fetchAdmin',
  async (status, { rejectWithValue }) => {
    try {
      return await orderService.getAdminOrders(status);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async (orderPayload, { rejectWithValue }) => {
    try {
      return await orderService.createOrder(orderPayload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateOrderStatusAsync = createAsyncThunk(
  'orders/updateStatus',
  async ({ orderId, status }, { rejectWithValue }) => {
    try {
      return await orderService.updateOrderStatus(orderId, status);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchAdminCoupons = createAsyncThunk(
  'orders/fetchCoupons',
  async (_, { rejectWithValue }) => {
    try {
      return await couponService.getCoupons();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const createCouponAsync = createAsyncThunk(
  'orders/createCoupon',
  async (payload, { rejectWithValue }) => {
    try {
      return await couponService.createCoupon(payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateCouponAsync = createAsyncThunk(
  'orders/updateCoupon',
  async ({ id, ...payload }, { rejectWithValue }) => {
    try {
      return await couponService.updateCoupon(id, payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteCouponAsync = createAsyncThunk(
  'orders/deleteCoupon',
  async (id, { rejectWithValue }) => {
    try {
      await couponService.deleteCoupon(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchReviews = createAsyncThunk(
  'orders/fetchReviews',
  async (productId, { rejectWithValue }) => {
    try {
      return await reviewService.getReviews(productId);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchAdminReviews = createAsyncThunk(
  'orders/fetchAdminReviews',
  async (status, { rejectWithValue }) => {
    try {
      return await reviewService.getAdminReviews(status);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const createReviewAsync = createAsyncThunk(
  'orders/createReview',
  async (payload, { rejectWithValue }) => {
    try {
      return await reviewService.createReview(payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateReviewStatusAsync = createAsyncThunk(
  'orders/updateReviewStatus',
  async ({ reviewId, status }, { rejectWithValue }) => {
    try {
      return await reviewService.updateReviewStatus(reviewId, status);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchAdminCustomers = createAsyncThunk(
  'orders/fetchCustomers',
  async (_, { rejectWithValue }) => {
    try {
      return await adminService.getCustomers();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const toggleCustomerStatusAsync = createAsyncThunk(
  'orders/toggleCustomerStatus',
  async (customerId, { rejectWithValue }) => {
    try {
      return await adminService.toggleCustomerStatus(customerId);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const fetchAdminAnalytics = createAsyncThunk(
  'orders/fetchAnalytics',
  async (_, { rejectWithValue }) => {
    try {
      return await adminService.getDashboardAnalytics();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState: {
    items: [],
    coupons: [],
    reviews: [],
    customers: [],
    analytics: {
      summary: { totalRevenue: 0, totalOrders: 0, totalCustomers: 0, totalProducts: 0 },
      monthlyRevenue: [],
      dailySales: [],
      categoryDistribution: [],
    },
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomerOrders.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCustomerOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchCustomerOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAdminOrders.fulfilled, (state, action) => {
        state.items = action.payload;
      })
      .addCase(placeOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.items.unshift(action.payload);
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateOrderStatusAsync.fulfilled, (state, action) => {
        const idx = state.items.findIndex((o) => o.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(fetchAdminCoupons.fulfilled, (state, action) => {
        state.coupons = action.payload;
      })
      .addCase(createCouponAsync.fulfilled, (state, action) => {
        state.coupons.unshift(action.payload);
      })
      .addCase(updateCouponAsync.fulfilled, (state, action) => {
        const idx = state.coupons.findIndex((c) => c.id === action.payload.id);
        if (idx !== -1) state.coupons[idx] = action.payload;
      })
      .addCase(deleteCouponAsync.fulfilled, (state, action) => {
        state.coupons = state.coupons.filter((c) => c.id !== action.payload);
      })
      .addCase(fetchReviews.fulfilled, (state, action) => {
        state.reviews = action.payload;
      })
      .addCase(fetchAdminReviews.fulfilled, (state, action) => {
        state.reviews = action.payload;
      })
      .addCase(createReviewAsync.fulfilled, (state, action) => {
        state.reviews.unshift(action.payload);
      })
      .addCase(updateReviewStatusAsync.fulfilled, (state, action) => {
        const idx = state.reviews.findIndex((r) => r.id === action.payload.id);
        if (idx !== -1) state.reviews[idx] = action.payload;
      })
      .addCase(fetchAdminCustomers.fulfilled, (state, action) => {
        state.customers = action.payload;
      })
      .addCase(toggleCustomerStatusAsync.fulfilled, (state, action) => {
        const idx = state.customers.findIndex((c) => c.id === action.payload.id);
        if (idx !== -1) state.customers[idx] = action.payload;
      })
      .addCase(fetchAdminAnalytics.fulfilled, (state, action) => {
        state.analytics = action.payload;
      });
  },
});

export default ordersSlice.reducer;
