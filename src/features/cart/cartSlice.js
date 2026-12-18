import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../services/api';

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/cart');
    return res.data.data.cart;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load cart');
  }
});

export const addToCart = createAsyncThunk(
  'cart/addItem',
  async ({ productId, quantity = 1, storeId }, { rejectWithValue }) => {
    try {
      const res = await api.post('/cart/items', { productId, quantity, storeId });
      return res.data.data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not add item');
    }
  }
);

export const updateCartItem = createAsyncThunk(
  'cart/updateItem',
  async ({ productId, quantity }, { rejectWithValue }) => {
    try {
      const res = await api.patch(`/cart/items/${productId}`, { quantity });
      return res.data.data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not update cart');
    }
  }
);

export const removeCartItem = createAsyncThunk(
  'cart/removeItem',
  async (productId, { rejectWithValue }) => {
    try {
      const res = await api.delete(`/cart/items/${productId}`);
      return res.data.data.cart;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Could not remove item');
    }
  }
);

export const clearCart = createAsyncThunk('cart/clear', async (_, { rejectWithValue }) => {
  try {
    const res = await api.delete('/cart');
    return res.data.data.cart;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Could not clear cart');
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    subtotalPaise: 0,
    itemCount: 0,
    storeId: null,
    couponCode: null,
    pricing: null,
    loading: false,
  },
  reducers: {
    resetCart(state) {
      state.items = [];
      state.subtotalPaise = 0;
      state.itemCount = 0;
      state.couponCode = null;
      state.pricing = null;
    },
  },
  extraReducers: (builder) => {
    const setCart = (state, action) => {
      const c = action.payload || {};
      state.items = c.items || [];
      state.subtotalPaise = c.subtotalPaise || 0;
      state.itemCount = c.itemCount || 0;
      state.storeId = c.storeId || state.storeId;
      state.couponCode = c.couponCode || null;
      state.pricing = c.pricing || null;
      state.loading = false;
    };
    builder
      .addCase(fetchCart.fulfilled, setCart)
      .addCase(addToCart.fulfilled, setCart)
      .addCase(updateCartItem.fulfilled, setCart)
      .addCase(removeCartItem.fulfilled, setCart)
      .addCase(clearCart.fulfilled, setCart);
  },
});

export const { resetCart } = cartSlice.actions;
export default cartSlice.reducer;
