import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Store, FolderTree, Award, Package, Search, Trash2, Power, Star } from 'lucide-react';
import { api } from '../../services/api';
import { formatINR } from '../../utils/format';
import { Pagination, StatusBadge } from '../../components/ui';

const TABS = [
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'brands', label: 'Brands', icon: Award },
  { id: 'stores', label: 'Stores', icon: Store },
];

export function AdminCatalogPage() {
  const [tab, setTab] = useState('products');

  // Shared lists
  const [products, setProducts] = useState([]);
  const [prodMeta, setProdMeta] = useState({ page: 1, totalPages: 1 });
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState('');
  const [prodPage, setProdPage] = useState(1);

  const [categories, setCategories] = useState([]);
  const [catSearch, setCatSearch] = useState('');

  const [brands, setBrands] = useState([]);
  const [brandSearch, setBrandSearch] = useState('');

  const [stores, setStores] = useState([]);
  const [storeMeta, setStoreMeta] = useState({ page: 1, totalPages: 1 });
  const [storeSearch, setStoreSearch] = useState('');
  const [storePage, setStorePage] = useState(1);
  const [managers, setManagers] = useState([]);

  // Forms
  const [catForm, setCatForm] = useState({ name: '', parentId: '', image: '', description: '' });
  const [brandForm, setBrandForm] = useState({ name: '', logo: '', description: '' });
  const [prodForm, setProdForm] = useState({
    name: '',
    sku: '',
    unit: '500 g',
    categoryId: '',
    brandId: '',
    mrpPaise: 10000,
    pricePaise: 8500,
    imageUrl: '',
    description: '',
    isFeatured: false,
  });
  const [storeForm, setStoreForm] = useState({
    name: '',
    code: '',
    phone: '',
    email: '',
    address: '',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110001',
    serviceRadiusKm: 10,
  });

  const loadCategoriesAndBrands = async () => {
    const [cRes, bRes, mRes] = await Promise.all([
      api.get('/categories', { params: { all: 'true' } }),
      api.get('/brands', { params: { all: 'true' } }),
      api.get('/admin/users', { params: { role: 'STORE_MANAGER' } }),
    ]);
    setCategories(cRes.data.data.categories || []);
    setBrands(bRes.data.data.brands || []);
    setManagers(mRes.data.data.users || []);
  };

  const loadProducts = async () => {
    const res = await api.get('/products', {
      params: {
        includeInactive: 'true',
        search: prodSearch || undefined,
        categoryId: prodCatFilter || undefined,
        page: prodPage,
        limit: 10,
      },
    });
    setProducts(res.data.data.products || []);
    setProdMeta(res.data.meta || { page: 1, totalPages: 1 });
  };

  const loadStores = async () => {
    const res = await api.get('/stores', {
      params: { search: storeSearch || undefined, page: storePage, limit: 10 },
    });
    setStores(res.data.data.stores || []);
    setStoreMeta(res.data.meta || { page: 1, totalPages: 1 });
  };

  useEffect(() => {
    loadCategoriesAndBrands();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [prodSearch, prodCatFilter, prodPage]);

  useEffect(() => {
    loadStores();
  }, [storeSearch, storePage]);

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', {
        name: catForm.name,
        parentId: catForm.parentId || null,
        image: catForm.image || undefined,
        description: catForm.description || undefined,
      });
      setCatForm({ name: '', parentId: '', image: '', description: '' });
      toast.success('Category created');
      loadCategoriesAndBrands();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating category');
    }
  };

  const handleToggleCategory = async (cat) => {
    try {
      await api.patch(`/categories/${cat._id}`, { isActive: !cat.isActive });
      toast.success(`Category ${cat.isActive ? 'deactivated' : 'activated'}`);
      loadCategoriesAndBrands();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await api.delete(`/categories/${cat._id}`);
      toast.success('Category deleted');
      loadCategoriesAndBrands();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleCreateBrand = async (e) => {
    e.preventDefault();
    try {
      await api.post('/brands', {
        name: brandForm.name,
        logo: brandForm.logo || undefined,
        description: brandForm.description || undefined,
      });
      setBrandForm({ name: '', logo: '', description: '' });
      toast.success('Brand created');
      loadCategoriesAndBrands();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating brand');
    }
  };

  const handleToggleBrand = async (brand) => {
    try {
      await api.patch(`/brands/${brand._id}`, { isActive: !brand.isActive });
      toast.success(`Brand ${brand.isActive ? 'deactivated' : 'activated'}`);
      loadCategoriesAndBrands();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDeleteBrand = async (brand) => {
    if (!window.confirm(`Delete brand "${brand.name}"?`)) return;
    try {
      await api.delete(`/brands/${brand._id}`);
      toast.success('Brand deleted');
      loadCategoriesAndBrands();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      await api.post('/products', {
        name: prodForm.name,
        sku: prodForm.sku,
        unit: prodForm.unit,
        categoryId: prodForm.categoryId,
        brandId: prodForm.brandId || null,
        mrpPaise: Number(prodForm.mrpPaise),
        pricePaise: Number(prodForm.pricePaise),
        images: prodForm.imageUrl ? [prodForm.imageUrl] : [],
        description: prodForm.description || undefined,
        isFeatured: prodForm.isFeatured,
      });
      toast.success('Product created');
      setProdForm({ ...prodForm, name: '', sku: '', imageUrl: '', description: '' });
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating product');
    }
  };

  const handleToggleProductStatus = async (prod) => {
    try {
      await api.patch(`/products/${prod._id}/status`, { isActive: !prod.isActive });
      toast.success(`Product ${prod.isActive ? 'deactivated' : 'activated'}`);
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleToggleFeatured = async (prod) => {
    try {
      await api.patch(`/products/${prod._id}`, { isFeatured: !prod.isFeatured });
      toast.success(prod.isFeatured ? 'Removed from featured' : 'Marked as featured');
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleDeleteProduct = async (prod) => {
    if (!window.confirm(`Delete product "${prod.name}"?`)) return;
    try {
      await api.delete(`/products/${prod._id}`);
      toast.success('Product deleted');
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleCreateStore = async (e) => {
    e.preventDefault();
    try {
      await api.post('/stores', {
        ...storeForm,
        serviceRadiusKm: Number(storeForm.serviceRadiusKm),
      });
      toast.success('Store created');
      setStoreForm({
        name: '',
        code: '',
        phone: '',
        email: '',
        address: '',
        city: 'New Delhi',
        state: 'Delhi',
        pincode: '110001',
        serviceRadiusKm: 10,
      });
      loadStores();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating store');
    }
  };

  const handleToggleStoreStatus = async (store) => {
    try {
      await api.patch(`/stores/${store._id}/status`, { isActive: !store.isActive });
      toast.success(`Store ${store.isActive ? 'deactivated' : 'activated'}`);
      loadStores();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update store status');
    }
  };

  const handleAssignManager = async (storeId, managerId) => {
    if (!managerId) return;
    try {
      await api.patch(`/stores/${storeId}/manager`, { managerId });
      toast.success('Store manager assigned');
      loadStores();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign manager');
    }
  };

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(catSearch.toLowerCase())
  );
  const filteredBrands = brands.filter((b) =>
    b.name.toLowerCase().includes(brandSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-neutral-900">Catalog &amp; Store Management</h1>
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border ${
                tab === t.id
                  ? 'bg-neutral-900 text-white border-neutral-900'
                  : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100'
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'products' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateProduct}
            className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3"
          >
            <h2 className="font-bold text-neutral-900">Add Product</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <input
                required
                placeholder="Product Name"
                value={prodForm.name}
                onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
              />
              <input
                required
                placeholder="SKU (e.g. QK-101)"
                value={prodForm.sku}
                onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value.toUpperCase() })}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
              />
              <select
                required
                value={prodForm.categoryId}
                onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
              >
                <option value="">Select Category</option>
                {categories
                  .filter((c) => c.isActive)
                  .map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
              </select>
              <select
                value={prodForm.brandId}
                onChange={(e) => setProdForm({ ...prodForm, brandId: e.target.value })}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
              >
                <option value="">Select Brand (Optional)</option>
                {brands
                  .filter((b) => b.isActive)
                  .map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name}
                    </option>
                  ))}
              </select>
              <input
                required
                placeholder="Unit (e.g. 500 g)"
                value={prodForm.unit}
                onChange={(e) => setProdForm({ ...prodForm, unit: e.target.value })}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
              />
              <input
                required
                type="number"
                min={0}
                placeholder="MRP (paise)"
                value={prodForm.mrpPaise}
                onChange={(e) => setProdForm({ ...prodForm, mrpPaise: e.target.value })}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
              />
              <input
                required
                type="number"
                min={0}
                placeholder="Selling Price (paise)"
                value={prodForm.pricePaise}
                onChange={(e) => setProdForm({ ...prodForm, pricePaise: e.target.value })}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
              />
              <input
                type="url"
                placeholder="Image URL (https://...)"
                value={prodForm.imageUrl}
                onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodForm.isFeatured}
                  onChange={(e) => setProdForm({ ...prodForm, isFeatured: e.target.checked })}
                />
                Mark as Featured Product
              </label>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
              >
                Create Product
              </button>
            </div>
          </form>

          <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-neutral-200 flex flex-wrap gap-3 items-center justify-between">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={prodSearch}
                  onChange={(e) => {
                    setProdSearch(e.target.value);
                    setProdPage(1);
                  }}
                  placeholder="Search by product name or SKU..."
                  className="w-full pl-9 pr-3 py-2 border border-neutral-300 rounded-lg text-xs"
                />
              </div>
              <select
                value={prodCatFilter}
                onChange={(e) => {
                  setProdCatFilter(e.target.value);
                  setProdPage(1);
                }}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-xs"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-neutral-50 border-b border-neutral-200 text-left text-xs uppercase text-neutral-500">
                  <tr>
                    <th className="p-3.5">Product</th>
                    <th className="p-3.5">SKU</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Brand</th>
                    <th className="p-3.5">MRP</th>
                    <th className="p-3.5">Price</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td className="p-3.5 font-medium flex items-center gap-2.5">
                        <img
                          src={p.images?.[0] || 'https://placehold.co/40x40?text=QK'}
                          alt={p.name}
                          className="w-9 h-9 rounded object-cover bg-neutral-100"
                        />
                        <span>{p.name}</span>
                      </td>
                      <td className="p-3.5 text-xs text-neutral-500">{p.sku}</td>
                      <td className="p-3.5 text-xs">{p.categoryId?.name || '-'}</td>
                      <td className="p-3.5 text-xs">{p.brandId?.name || '-'}</td>
                      <td className="p-3.5 text-xs text-neutral-400">{formatINR(p.mrpPaise)}</td>
                      <td className="p-3.5 font-semibold">{formatINR(p.pricePaise)}</td>
                      <td className="p-3.5">
                        <StatusBadge status={p.isActive ? 'CONFIRMED' : 'CANCELLED'} />
                      </td>
                      <td className="p-3.5 flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleFeatured(p)}
                          title={p.isFeatured ? 'Unfeature' : 'Feature'}
                          className={`p-1.5 rounded border ${
                            p.isFeatured
                              ? 'bg-amber-100 border-amber-300 text-amber-700'
                              : 'border-neutral-200 text-neutral-400'
                          }`}
                        >
                          <Star className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggleProductStatus(p)}
                          title={p.isActive ? 'Deactivate' : 'Activate'}
                          className="p-1.5 rounded border border-neutral-200 text-neutral-700 hover:bg-neutral-100"
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p)}
                          title="Delete"
                          className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-3 border-t border-neutral-100">
              <Pagination
                page={prodMeta.page}
                totalPages={prodMeta.totalPages}
                onPageChange={setProdPage}
              />
            </div>
          </div>
        </div>
      )}

      {tab === 'categories' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleCreateCategory}
            className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3 h-fit"
          >
            <h2 className="font-bold text-neutral-900">Add Category</h2>
            <input
              required
              value={catForm.name}
              onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
              placeholder="Category Name"
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm"
            />
            <select
              value={catForm.parentId}
              onChange={(e) => setCatForm({ ...catForm, parentId: e.target.value })}
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm"
            >
              <option value="">Top-level Category (No Parent)</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="url"
              value={catForm.image}
              onChange={(e) => setCatForm({ ...catForm, image: e.target.value })}
              placeholder="Image URL (Optional)"
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-neutral-900 text-white text-sm font-semibold"
            >
              Create Category
            </button>
          </form>

          <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-neutral-900">Categories ({filteredCategories.length})</h2>
              <input
                type="text"
                value={catSearch}
                onChange={(e) => setCatSearch(e.target.value)}
                placeholder="Search categories..."
                className="px-3 py-1.5 border border-neutral-300 rounded-lg text-xs"
              />
            </div>
            <div className="divide-y divide-neutral-100">
              {filteredCategories.map((c) => (
                <div key={c._id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">
                      {c.parentId?.name ? `${c.parentId.name} → ` : ''}
                      {c.name}
                    </p>
                    <p className="text-xs text-neutral-400">/{c.slug}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleCategory(c)}
                      className={`px-2.5 py-1 rounded text-xs font-semibold ${
                        c.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-neutral-200 text-neutral-600'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Inactive'}
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(c)}
                      className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'brands' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleCreateBrand}
            className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3 h-fit"
          >
            <h2 className="font-bold text-neutral-900">Add Brand</h2>
            <input
              required
              value={brandForm.name}
              onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })}
              placeholder="Brand Name"
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm"
            />
            <input
              type="url"
              value={brandForm.logo}
              onChange={(e) => setBrandForm({ ...brandForm, logo: e.target.value })}
              placeholder="Logo URL (Optional)"
              className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-neutral-900 text-white text-sm font-semibold"
            >
              Create Brand
            </button>
          </form>

          <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-neutral-900">Brands ({filteredBrands.length})</h2>
              <input
                type="text"
                value={brandSearch}
                onChange={(e) => setBrandSearch(e.target.value)}
                placeholder="Search brands..."
                className="px-3 py-1.5 border border-neutral-300 rounded-lg text-xs"
              />
            </div>
            <div className="divide-y divide-neutral-100">
              {filteredBrands.map((b) => (
                <div key={b._id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">{b.name}</p>
                    <p className="text-xs text-neutral-400">/{b.slug}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleBrand(b)}
                      className={`px-2.5 py-1 rounded text-xs font-semibold ${
                        b.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-neutral-200 text-neutral-600'
                      }`}
                    >
                      {b.isActive ? 'Active' : 'Inactive'}
                    </button>
                    <button
                      onClick={() => handleDeleteBrand(b)}
                      className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'stores' && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateStore}
            className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3"
          >
            <h2 className="font-bold text-neutral-900">Add Dark Store</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <input
                required
                placeholder="Store Name"
                value={storeForm.name}
                onChange={(e) => setStoreForm({ ...storeForm, name: e.target.value })}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
              />
              <input
                required
                placeholder="Store Code (e.g. QK-MUM-01)"
                value={storeForm.code}
                onChange={(e) => setStoreForm({ ...storeForm, code: e.target.value.toUpperCase() })}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
              />
              <input
                required
                placeholder="Phone (10+ digits)"
                value={storeForm.phone}
                onChange={(e) => setStoreForm({ ...storeForm, phone: e.target.value })}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
              />
              <input
                required
                placeholder="Address"
                value={storeForm.address}
                onChange={(e) => setStoreForm({ ...storeForm, address: e.target.value })}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
              />
              <input
                required
                placeholder="City"
                value={storeForm.city}
                onChange={(e) => setStoreForm({ ...storeForm, city: e.target.value })}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
              />
              <input
                required
                placeholder="State"
                value={storeForm.state}
                onChange={(e) => setStoreForm({ ...storeForm, state: e.target.value })}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
              />
              <input
                required
                placeholder="Pincode (6 digits)"
                value={storeForm.pincode}
                onChange={(e) => setStoreForm({ ...storeForm, pincode: e.target.value })}
                className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
              >
                Create Store
              </button>
            </div>
          </form>

          <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-neutral-200 flex items-center justify-between gap-3">
              <h2 className="font-bold text-neutral-900">Dark Stores</h2>
              <input
                type="text"
                value={storeSearch}
                onChange={(e) => {
                  setStoreSearch(e.target.value);
                  setStorePage(1);
                }}
                placeholder="Search store name, code, city..."
                className="px-3 py-1.5 border border-neutral-300 rounded-lg text-xs w-64"
              />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-neutral-50 border-b border-neutral-200 text-left text-xs uppercase text-neutral-500">
                  <tr>
                    <th className="p-3.5">Store</th>
                    <th className="p-3.5">Code</th>
                    <th className="p-3.5">Location</th>
                    <th className="p-3.5">Manager</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {stores.map((s) => (
                    <tr key={s._id}>
                      <td className="p-3.5 font-semibold">{s.name}</td>
                      <td className="p-3.5 text-xs text-neutral-500">{s.code}</td>
                      <td className="p-3.5 text-xs">
                        {s.city}, {s.state} - {s.pincode}
                      </td>
                      <td className="p-3.5">
                        <select
                          value={s.managerId?._id || ''}
                          onChange={(e) => handleAssignManager(s._id, e.target.value)}
                          className="px-2 py-1 border border-neutral-300 rounded text-xs"
                        >
                          <option value="">Unassigned</option>
                          {managers.map((m) => (
                            <option key={m._id} value={m._id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="p-3.5">
                        <StatusBadge status={s.isActive ? 'CONFIRMED' : 'CANCELLED'} />
                      </td>
                      <td className="p-3.5">
                        <button
                          onClick={() => handleToggleStoreStatus(s)}
                          className="px-2.5 py-1 rounded border border-neutral-300 text-xs font-semibold hover:bg-neutral-100"
                        >
                          {s.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-3 border-t border-neutral-100">
              <Pagination
                page={storeMeta.page}
                totalPages={storeMeta.totalPages}
                onPageChange={setStorePage}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
