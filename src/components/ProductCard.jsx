import { Link } from 'react-router-dom';
import { Plus, Minus, Star } from 'lucide-react';
import { formatINR } from '../utils/format';

export function ProductCard({ product, cartQty = 0, onAdd, onUpdateQty }) {
  const discount =
    product.mrpPaise > product.pricePaise
      ? Math.round(((product.mrpPaise - product.pricePaise) / product.mrpPaise) * 100)
      : 0;

  const outOfStock = product.inStock === false || product.availableQuantity === 0;

  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-3.5 flex flex-col justify-between hover:border-neutral-300 transition-colors">
      <div>
        <Link to={`/products/${product._id}`} className="block relative mb-3">
          <img
            src={product.images?.[0] || '/images/products/tomatoes.jpg'}
            alt={product.name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = 'https://placehold.co/300x300?text=QuickKart';
            }}
            className="w-full h-36 object-contain p-2 rounded-lg bg-neutral-50"
          />
          {discount > 0 && (
            <span className="absolute top-2 left-2 bg-emerald-700 text-white text-[10px] font-bold px-2 py-0.5 rounded">
              {discount}% OFF
            </span>
          )}
        </Link>

        <div className="flex items-center justify-between text-xs text-neutral-500 mb-1">
          <span>{product.unit}</span>
          {product.ratingCount > 0 && (
            <span className="inline-flex items-center gap-0.5 text-amber-600 font-medium">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {product.ratingAvg}
            </span>
          )}
        </div>

        <Link
          to={`/products/${product._id}`}
          className="font-semibold text-sm text-neutral-900 line-clamp-2 hover:text-emerald-700"
        >
          {product.name}
        </Link>
      </div>

      <div className="mt-3 pt-2 border-t border-neutral-100 flex items-center justify-between gap-2">
        <div>
          <p className="font-bold text-sm text-neutral-900">{formatINR(product.pricePaise)}</p>
          {product.mrpPaise > product.pricePaise && (
            <p className="text-xs text-neutral-400 line-through">{formatINR(product.mrpPaise)}</p>
          )}
        </div>

        {outOfStock ? (
          <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2.5 py-1.5 rounded-lg">
            Out of stock
          </span>
        ) : cartQty > 0 ? (
          <div className="flex items-center bg-emerald-700 text-white rounded-lg overflow-hidden">
            <button
              onClick={() => onUpdateQty(product._id, cartQty - 1)}
              className="px-2 py-1.5 hover:bg-emerald-800"
              aria-label="Decrease quantity"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-bold">{cartQty}</span>
            <button
              onClick={() => onUpdateQty(product._id, cartQty + 1)}
              className="px-2 py-1.5 hover:bg-emerald-800"
              aria-label="Increase quantity"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => onAdd(product._id)}
            className="px-3.5 py-1.5 rounded-lg border border-emerald-700 text-emerald-700 font-bold text-xs hover:bg-emerald-700 hover:text-white transition-colors"
          >
            ADD
          </button>
        )}
      </div>
    </div>
  );
}

