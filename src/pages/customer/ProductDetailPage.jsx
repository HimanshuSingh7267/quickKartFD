import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { ArrowLeft, Star, ShoppingCart } from 'lucide-react';
import { api } from '../../services/api';
import { addToCart } from '../../features/cart/cartSlice';
import { formatINR } from '../../utils/format';

export function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { selectedStoreId } = useSelector((s) => s.products);

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [pRes, rRes] = await Promise.all([
          api.get(`/products/${id}`, { params: { storeId: selectedStoreId || undefined } }),
          api.get(`/reviews/product/${id}`),
        ]);
        setProduct(pRes.data.data.product);
        setReviews(rRes.data.data.reviews || []);
      } catch {
        toast.error('Product not found');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, selectedStoreId]);

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    const res = await dispatch(addToCart({ productId: product._id, quantity: qty, storeId: selectedStoreId }));
    if (addToCart.rejected.match(res)) toast.error(res.payload);
    else toast.success(`Added ${qty} to cart`);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reviews', { productId: id, rating: Number(rating), comment });
      toast.success('Review submitted');
      setComment('');
      const rRes = await api.get(`/reviews/product/${id}`);
      setReviews(rRes.data.data.reviews || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    }
  };

  if (loading) return <div className="py-12 text-center text-sm text-neutral-500">Loading product...</div>;
  if (!product) return null;

  return (
    <div className="space-y-8">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="bg-white border border-neutral-200 rounded-2xl p-6 grid md:grid-cols-2 gap-8">
        <img
          src={product.images?.[0] || 'https://placehold.co/500x500?text=QuickKart'}
          alt={product.name}
          className="w-full h-80 object-cover rounded-xl bg-neutral-100"
        />

        <div className="flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-emerald-700">
              {product.categoryId?.name} • {product.unit}
            </p>
            <h1 className="text-2xl font-extrabold text-neutral-900 mt-1">{product.name}</h1>
            <p className="text-sm text-neutral-600 mt-3">{product.description}</p>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="text-2xl font-extrabold text-neutral-900">
                {formatINR(product.pricePaise)}
              </span>
              {product.mrpPaise > product.pricePaise && (
                <span className="text-sm text-neutral-400 line-through">
                  {formatINR(product.mrpPaise)}
                </span>
              )}
            </div>

            {product.availableQuantity !== undefined && (
              <p className="text-xs text-neutral-500 mt-2">
                Available in selected store: <strong>{product.availableQuantity}</strong>
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center border border-neutral-300 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3 py-2.5 text-sm font-bold hover:bg-neutral-100"
              >
                -
              </button>
              <span className="px-4 py-2.5 text-sm font-bold">{qty}</span>
              <button
                type="button"
                onClick={() =>
                  setQty((q) =>
                    product.availableQuantity ? Math.min(product.availableQuantity, q + 1) : q + 1
                  )
                }
                className="px-3 py-2.5 text-sm font-bold hover:bg-neutral-100"
              >
                +
              </button>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={product.inStock === false || product.availableQuantity === 0}
              className="flex-1 sm:flex-initial px-6 py-3 rounded-xl bg-emerald-700 text-white font-bold text-sm hover:bg-emerald-800 disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              <ShoppingCart className="w-4 h-4" />
              {product.inStock === false || product.availableQuantity === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-bold text-neutral-900">Customer Reviews ({reviews.length})</h2>

        {user && (
          <form onSubmit={handleReviewSubmit} className="flex flex-col sm:flex-row gap-3">
            <select
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} Stars
                </option>
              ))}
            </select>
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write your review..."
              className="flex-1 px-3 py-2 border border-neutral-300 rounded-lg text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-neutral-900 text-white text-sm font-semibold"
            >
              Submit
            </button>
          </form>
        )}

        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r._id} className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-100">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-neutral-900">{r.customerId?.name || 'Customer'}</span>
                <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {r.rating}/5
                </span>
              </div>
              {r.comment && <p className="text-sm text-neutral-700 mt-1">{r.comment}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

