import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { History, Plus, Minus } from 'lucide-react';
import { api } from '../../services/api';
import { Modal } from '../../components/ui';
import { formatDateTime } from '../../utils/format';

export function StoreInventoryPage() {
  const [inventory, setInventory] = useState([]);
  const [store, setStore] = useState(null);
  const [search, setSearch] = useState('');
  const [historyModal, setHistoryModal] = useState({ open: false, item: null, movements: [] });

  const load = async () => {
    const [invRes, storeRes] = await Promise.all([
      api.get('/inventory', { params: { search: search || undefined, limit: 100 } }),
      api.get('/stores/my-store').catch(() => ({ data: { data: { store: null } } })),
    ]);
    setInventory(invRes.data.data.inventory || []);
    setStore(storeRes.data.data.store || null);
  };

  useEffect(() => {
    load();
  }, [search]);

  const handleStockIn = async (id, quantity) => {
    try {
      await api.post(`/inventory/${id}/stock-in`, { quantity, reason: 'Store restock' });
      toast.success(`Added +${quantity} units`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleStockOut = async (id, quantity) => {
    try {
      await api.post(`/inventory/${id}/stock-out`, { quantity, reason: 'Store stock removal' });
      toast.success(`Removed ${quantity} unit`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const openHistory = async (item) => {
    try {
      const res = await api.get(`/inventory/${item._id}/movements`, { params: { limit: 25 } });
      setHistoryModal({ open: true, item, movements: res.data.data.movements || [] });
    } catch {
      toast.error('Failed to load movements');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-neutral-900">Store Inventory</h1>
          {store && (
            <p className="text-xs text-neutral-500">
              {store.name} ({store.code}) — {store.city}
            </p>
          )}
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search product or SKU..."
          className="px-3 py-2 bg-white border border-neutral-300 rounded-lg text-xs w-64"
        />
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-neutral-50 border-b border-neutral-200 text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Available</th>
              <th className="px-4 py-3">Reserved</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {inventory.map((inv) => {
              const isLow = inv.availableQuantity <= inv.lowStockThreshold;
              return (
                <tr key={inv._id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{inv.productId?.name}</p>
                    <p className="text-xs text-neutral-400">{inv.productId?.sku}</p>
                  </td>
                  <td className="px-4 py-3 text-neutral-600">{inv.totalQuantity ?? inv.availableQuantity}</td>
                  <td className="px-4 py-3 font-bold">{inv.availableQuantity}</td>
                  <td className="px-4 py-3 text-neutral-500">{inv.reservedQuantity}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        inv.availableQuantity === 0
                          ? 'bg-rose-100 text-rose-700'
                          : isLow
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {inv.availableQuantity === 0 ? 'Out of Stock' : isLow ? 'Low Stock' : 'Healthy'}
                    </span>
                  </td>
                  <td className="px-4 py-3 flex gap-2">
                    <button
                      onClick={() => handleStockIn(inv._id, 10)}
                      className="px-2.5 py-1 rounded bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> 10
                    </button>
                    <button
                      onClick={() => handleStockOut(inv._id, 1)}
                      className="px-2.5 py-1 rounded border border-neutral-300 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Minus className="w-3 h-3" /> 1
                    </button>
                    <button
                      onClick={() => openHistory(inv)}
                      className="px-2.5 py-1 rounded border border-neutral-300 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <History className="w-3 h-3" /> History
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal
        open={historyModal.open}
        onClose={() => setHistoryModal({ open: false, item: null, movements: [] })}
        title={`Stock History — ${historyModal.item?.productId?.name || ''}`}
      >
        <div className="max-h-80 overflow-y-auto divide-y divide-neutral-100 text-xs">
          {historyModal.movements.length === 0 ? (
            <p className="py-6 text-center text-neutral-500">No stock movements yet.</p>
          ) : (
            historyModal.movements.map((m) => (
              <div key={m._id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-neutral-900">
                    {m.type} ({m.quantity > 0 ? `+${m.quantity}` : m.quantity})
                  </p>
                  <p className="text-neutral-500">{m.reason}</p>
                  <p className="text-[11px] text-neutral-400">{formatDateTime(m.createdAt)}</p>
                </div>
                <div className="text-right text-neutral-600">
                  {m.previousAvailable} → <strong>{m.newAvailable}</strong>
                </div>
              </div>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
}
