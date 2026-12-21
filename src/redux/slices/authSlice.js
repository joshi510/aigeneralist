import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authService } from '../../services/authService';

export const hydrateCustomerSession = createAsyncThunk(
  'auth/hydrateCustomer',
  async (_, { rejectWithValue }) => {
    try {
      return await authService.getCustomerMe();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const loginCustomer = createAsyncThunk(
  'auth/loginCustomer',
  async (credentials, { rejectWithValue }) => {
    try {
      return await authService.loginCustomer(credentials);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const registerCustomer = createAsyncThunk(
  'auth/registerCustomer',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.registerCustomer(payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const logoutCustomerAsync = createAsyncThunk('auth/logoutCustomer', async () => {
  try {
    await authService.logoutCustomer();
  } catch {
    // Ignore cookie clear errors
  }
});

export const updateCustomerProfileAsync = createAsyncThunk(
  'auth/updateCustomerProfile',
  async (payload, { rejectWithValue }) => {
    try {
      return await authService.updateProfile(payload);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const addCustomerAddressAsync = createAsyncThunk(
  'auth/addCustomerAddress',
  async (payload, { rejectWithValue }) => {
    try {
      await authService.createAddress(payload);
      return await authService.listAddresses();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateCustomerAddressAsync = createAsyncThunk(
  'auth/updateCustomerAddress',
  async ({ id, ...payload }, { rejectWithValue }) => {
    try {
      await authService.updateAddress(id, payload);
      return await authService.listAddresses();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const deleteCustomerAddressAsync = createAsyncThunk(
  'auth/deleteCustomerAddress',
  async (id, { rejectWithValue }) => {
    try {
      await authService.deleteAddress(id);
      return id;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const hydrateAdminSession = createAsyncThunk(
  'auth/hydrateAdmin',
  async (_, { rejectWithValue }) => {
    try {
      return await authService.getAdminMe();
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const loginAdmin = createAsyncThunk(
  'auth/loginAdmin',
  async (credentials, { rejectWithValue }) => {
    try {
      return await authService.loginAdmin(credentials);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const logoutAdminAsync = createAsyncThunk('auth/logoutAdmin', async () => {
  try {
    await authService.logoutAdmin();
  } catch {
    // Ignore cookie clear errors
  }
});

const initialState = {
  customer: {
    user: null,
    addresses: [],
    isAuthenticated: false,
    initialized: false,
    loading: false,
    error: null,
  },
  admin: {
    user: null,
    isAuthenticated: false,
    initialized: false,
    loading: false,
    error: null,
  },
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logoutCustomer(state) {
      state.customer = {
        user: null,
        addresses: [],
        isAuthenticated: false,
        initialized: true,
        loading: false,
        error: null,
      };
    },
    clearCustomerAuthError(state) {
      state.customer.error = null;
    },
    logoutAdmin(state) {
      state.admin = {
        user: null,
        isAuthenticated: false,
        initialized: true,
        loading: false,
        error: null,
      };
    },
    clearAdminAuthError(state) {
      state.admin.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateCustomerSession.fulfilled, (state, action) => {
        state.customer.user = action.payload.user;
        state.customer.addresses = action.payload.addresses || [];
        state.customer.isAuthenticated = true;
        state.customer.initialized = true;
      })
      .addCase(hydrateCustomerSession.rejected, (state) => {
        state.customer.user = null;
        state.customer.addresses = [];
        state.customer.isAuthenticated = false;
        state.customer.initialized = true;
      })
      .addCase(loginCustomer.pending, (state) => {
        state.customer.loading = true;
        state.customer.error = null;
      })
      .addCase(loginCustomer.fulfilled, (state, action) => {
        state.customer.loading = false;
        state.customer.user = action.payload.user;
        state.customer.addresses = action.payload.addresses || [];
        state.customer.isAuthenticated = true;
        state.customer.initialized = true;
      })
      .addCase(loginCustomer.rejected, (state, action) => {
        state.customer.loading = false;
        state.customer.error = action.payload;
      })
      .addCase(registerCustomer.pending, (state) => {
        state.customer.loading = true;
        state.customer.error = null;
      })
      .addCase(registerCustomer.fulfilled, (state, action) => {
        state.customer.loading = false;
        state.customer.user = action.payload.user;
        state.customer.addresses = action.payload.addresses || [];
        state.customer.isAuthenticated = true;
        state.customer.initialized = true;
      })
      .addCase(registerCustomer.rejected, (state, action) => {
        state.customer.loading = false;
        state.customer.error = action.payload;
      })
      .addCase(logoutCustomerAsync.fulfilled, (state) => {
        state.customer = {
          user: null,
          addresses: [],
          isAuthenticated: false,
          initialized: true,
          loading: false,
          error: null,
        };
      })
      .addCase(updateCustomerProfileAsync.fulfilled, (state, action) => {
        state.customer.user = action.payload;
      })
      .addCase(addCustomerAddressAsync.fulfilled, (state, action) => {
        state.customer.addresses = action.payload;
      })
      .addCase(updateCustomerAddressAsync.fulfilled, (state, action) => {
        state.customer.addresses = action.payload;
      })
      .addCase(deleteCustomerAddressAsync.fulfilled, (state, action) => {
        state.customer.addresses = state.customer.addresses.filter(
          (a) => a.id !== action.payload
        );
      })
      .addCase(hydrateAdminSession.fulfilled, (state, action) => {
        state.admin.user = action.payload.admin;
        state.admin.isAuthenticated = true;
        state.admin.initialized = true;
      })
      .addCase(hydrateAdminSession.rejected, (state) => {
        state.admin.user = null;
        state.admin.isAuthenticated = false;
        state.admin.initialized = true;
      })
      .addCase(loginAdmin.pending, (state) => {
        state.admin.loading = true;
        state.admin.error = null;
      })
      .addCase(loginAdmin.fulfilled, (state, action) => {
        state.admin.loading = false;
        state.admin.user = action.payload.admin;
        state.admin.isAuthenticated = true;
        state.admin.initialized = true;
      })
      .addCase(loginAdmin.rejected, (state, action) => {
        state.admin.loading = false;
        state.admin.error = action.payload;
      })
      .addCase(logoutAdminAsync.fulfilled, (state) => {
        state.admin = {
          user: null,
          isAuthenticated: false,
          initialized: true,
          loading: false,
          error: null,
        };
      });
  },
});

export const {
  logoutCustomer,
  clearCustomerAuthError,
  logoutAdmin,
  clearAdminAuthError,
} = authSlice.actions;

export default authSlice.reducer;
