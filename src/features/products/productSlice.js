import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../services/api';

export const fetchStores = createAsyncThunk('products/fetchStores', async () => {
  const res = await api.get('/stores/nearby');
  return res.data.data.stores || [];
});

export const fetchCategories = createAsyncThunk('products/fetchCategories', async () => {
  const res = await api.get('/categories');
  return res.data.data.categories || [];
});

export const fetchBrands = createAsyncThunk('products/fetchBrands', async () => {
  const res = await api.get('/brands');
  return res.data.data.brands || [];
});

export const fetchProducts = createAsyncThunk('products/fetchProducts', async (params = {}) => {
  const res = await api.get('/products', { params });
  return res.data;
});

const productSlice = createSlice({
  name: 'products',
  initialState: {
    stores: [],
    selectedStoreId: localStorage.getItem('qk_store_id') || '',
    categories: [],
    brands: [],
    items: [],
    meta: { total: 0, page: 1, totalPages: 1 },
    loading: false,
  },
  reducers: {
    setSelectedStoreId(state, action) {
      state.selectedStoreId = action.payload;
      localStorage.setItem('qk_store_id', action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStores.fulfilled, (state, action) => {
        state.stores = action.payload;
        const isValidSelection = action.payload.some((s) => s._id === state.selectedStoreId);
        if (!isValidSelection && action.payload.length > 0) {
          state.selectedStoreId = action.payload[0]._id;
          localStorage.setItem('qk_store_id', action.payload[0]._id);
        } else if (!isValidSelection) {
          state.selectedStoreId = '';
          localStorage.removeItem('qk_store_id');
        }
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload;
      })
      .addCase(fetchBrands.fulfilled, (state, action) => {
        state.brands = action.payload;
      })
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.items = action.payload.data?.products || [];
        state.meta = action.payload.meta || { total: 0, page: 1, totalPages: 1 };
        state.loading = false;
      })
      .addCase(fetchProducts.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const { setSelectedStoreId } = productSlice.actions;
export default productSlice.reducer;

