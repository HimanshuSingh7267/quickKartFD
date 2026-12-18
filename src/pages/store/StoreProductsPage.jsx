import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { formatINR } from '../../utils/format';
import { Pagination, StatusBadge } from '../../components/ui';

export function StoreProductsPage() {
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    api
      .get('/store-manager/products', { params: { search: search || undefined, page, limit: 15 } })
      .then((res) => {
        setProducts(res.data.data.products || []);
        setMeta(res.data.meta || { page: 1, totalPages: 1 });
      });
  }, [search, page]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-neutral-900">Store Products &amp; Availability</h1>
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search product or SKU..."
          className="px-3 py-2 bg-white border border-neutral-300 rounded-lg text-xs w-64"
        />
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-neutral-50 border-b border-neutral-200 text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Available</th>
              <th className="px-4 py-3">Catalog Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {products.map((p) => (
              <tr key={p._id}>
                <td className="px-4 py-3 flex items-center gap-2.5 font-semibold">
                  <img
                    src={p.images?.[0] || 'https://placehold.co/40x40?text=QK'}
                    alt={p.name}
                    className="w-9 h-9 rounded object-cover bg-neutral-100"
                  />
                  <span>{p.name}</span>
                </td>
                <td className="px-4 py-3 text-xs text-neutral-500">{p.sku}</td>
                <td className="px-4 py-3 text-xs">{p.categoryId?.name || '-'}</td>
                <td className="px-4 py-3 font-semibold">{formatINR(p.pricePaise)}</td>
                <td className="px-4 py-3 font-bold">{p.availableQuantity}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={p.isActive ? 'CONFIRMED' : 'CANCELLED'} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
    </div>
  );
}

