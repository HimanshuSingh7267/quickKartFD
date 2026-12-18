import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import { api } from '../../services/api';

export function StoreLowStockPage() {
  const [items, setItems] = useState([]);

  const load = async () => {
    try {
      const res = await api.get('/store-manager/inventory/low-stock');
      setItems(res.data.data.inventory || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load low-stock items');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleRestock = async (id) => {
    try {
      await api.post(`/store-manager/inventory/${id}/stock-in`, {
        quantity: 20,
        reason: 'Low-stock replenishment',
      });
      toast.success('Restocked +20 units');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Restock failed');
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-neutral-900">Low-Stock &amp; Out-of-Stock Alerts</h1>
      <div className="bg-white border border-neutral-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-neutral-50 border-b border-neutral-200 text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Available</th>
              <th className="px-4 py-3">Threshold</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-neutral-500 text-xs">
                  No low-stock alerts right now.
                </td>
              </tr>
            ) : (
              items.map((inv) => (
                <tr key={inv._id}>
                  <td className="px-4 py-3 font-semibold">{inv.productId?.name}</td>
                  <td className="px-4 py-3 text-xs text-neutral-500">{inv.productId?.sku}</td>
                  <td className="px-4 py-3 font-bold text-rose-600">{inv.availableQuantity}</td>
                  <td className="px-4 py-3 text-xs">{inv.lowStockThreshold}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleRestock(inv._id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Restock +20
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

