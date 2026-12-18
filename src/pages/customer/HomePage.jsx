import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Search, Clock, SlidersHorizontal } from 'lucide-react';
import { fetchCategories, fetchBrands, fetchProducts } from '../../features/products/productSlice';
import { addToCart, updateCartItem } from '../../features/cart/cartSlice';
import { ProductCard } from '../../components/ProductCard';
import { EmptyState, Pagination, SkeletonGrid } from '../../components/ui';

export function HomePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { categories, brands, items: products, meta, loading, selectedStoreId } = useSelector((s) => s.products);
  const { items: cartItems } = useSelector((s) => s.cart);

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchBrands());
  }, [dispatch]);

  useEffect(() => {
    dispatch(
      fetchProducts({
        storeId: selectedStoreId || undefined,
        categoryId: categoryId || undefined,
        brandId: brandId || undefined,
        search: search || undefined,
        sort: sort !== 'newest' ? sort : undefined,
        page,
        limit: 12,
      })
    );
  }, [dispatch, selectedStoreId, categoryId, brandId, search, sort, page]);

  const cartQtyMap = new Map(cartItems.map((i) => [String(i.productId), i.quantity]));

  const handleAdd = async (productId) => {
    if (!user) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }
    const res = await dispatch(addToCart({ productId, quantity: 1, storeId: selectedStoreId }));
    if (addToCart.rejected.match(res)) toast.error(res.payload);
    else toast.success('Added to cart');
  };

  const handleUpdateQty = async (productId, quantity) => {
    const res = await dispatch(updateCartItem({ productId, quantity }));
    if (updateCartItem.rejected.match(res)) toast.error(res.payload);
  };

  return (
    <div className="space-y-6">
      <section className="bg-amber-400 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-amber-500/30">
        <div>
          <span className="inline-flex items-center gap-1.5 bg-neutral-900 text-amber-400 text-xs font-bold px-3 py-1 rounded-full mb-3">
            <Clock className="w-3.5 h-3.5" /> DELIVERY IN 10 MINUTES
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900">
            Fresh groceries &amp; daily essentials
          </h1>
          <p className="text-sm text-neutral-800 mt-1">
            Order from your nearest dark store with real-time tracking.
          </p>
        </div>
        <div className="bg-white/90 rounded-xl px-4 py-3 text-xs font-semibold text-neutral-900 border border-amber-500/30">
          Use code <span className="font-extrabold text-emerald-700">FRESH50</span> for ₹50 off
        </div>
      </section>

      <section className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search milk, bread, fruits, snacks..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-neutral-300 rounded-xl text-sm focus:outline-none focus:border-neutral-900"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={brandId}
            onChange={(e) => {
              setBrandId(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2.5 bg-white border border-neutral-300 rounded-xl text-sm font-medium focus:outline-none"
            aria-label="Filter by brand"
          >
            <option value="">All Brands</option>
            {brands.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>
          <SlidersHorizontal className="w-4 h-4 text-neutral-500" />
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2.5 bg-white border border-neutral-300 rounded-xl text-sm font-medium focus:outline-none"
            aria-label="Sort products"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>
      </section>

      <section className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => {
            setCategoryId('');
            setPage(1);
          }}
          className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border ${
            !categoryId
              ? 'bg-neutral-900 text-white border-neutral-900'
              : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => {
              setCategoryId(cat._id);
              setPage(1);
            }}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border ${
              categoryId === cat._id
                ? 'bg-neutral-900 text-white border-neutral-900'
                : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </section>

      <section>
        {loading ? (
          <SkeletonGrid count={8} />
        ) : products.length === 0 ? (
          <EmptyState
            title="No products found"
            description="Try clearing your search or selecting another category."
          />
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  cartQty={cartQtyMap.get(String(product._id)) || 0}
                  onAdd={handleAdd}
                  onUpdateQty={handleUpdateQty}
                />
              ))}
            </div>
            <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
          </>
        )}
      </section>
    </div>
  );
}

