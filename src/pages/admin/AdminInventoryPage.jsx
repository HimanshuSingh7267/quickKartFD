import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Boxes, AlertTriangle, PackageX, History, Plus, Minus, Sliders } from 'lucide-react';
import { api } from '../../services/api';
import { Modal, Pagination, StatCard } from '../../components/ui';
import { formatDateTime } from '../../utils/format';

export function AdminInventoryPage() {
  const [summary, setSummary] = useState({
    totalRecords: 0,
    totalUnits: 0,
    totalAvailable: 0,
    totalReserved: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
  });
  const [inventory, setInventory] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);

  const [search, setSearch] = useState('');
  const [storeFilter, setStoreFilter] = useState('');
  const [stockFilter, setStockFilter] = useState('');
  const [sort, setSort] = useState('');
  const [page, setPage] = useState(1);

  const [initForm, setInitForm] = useState({
    storeId: '',
    productId: '',
    totalQuantity: 50,
    lowStockThreshold: 10,
  });

  const [actionModal, setActionModal] = useState({ open: false, type: '', item: null });
  const [actionForm, setActionForm] = useState({ quantity: 10, reason: '', notes: '' });
  const [historyModal, setHistoryModal] = useState({ open: false, item: null, movements: [] });

  const loadBase = async () => {
    const [sumRes, storeRes, prodRes] = await Promise.all([
      api.get('/inventory/summary', { params: { storeId: storeFilter || undefined } }),
      api.get('/stores'),
      api.get('/products', { params: { limit: 100 } }),
    ]);
    setSummary(sumRes.data.data.overview || {});
    setStores(storeRes.data.data.stores || []);
    setProducts(prodRes.data.data.products || []);
  };

  const loadList = async () => {
    const res = await api.get('/inventory', {
      params: {
        search: search || undefined,
        storeId: storeFilter || undefined,
        lowStock: stockFilter === 'low' ? 'true' : undefined,
        outOfStock: stockFilter === 'out' ? 'true' : undefined,
        sort: sort || undefined,
        page,
        limit: 12,
      },
    });
    setInventory(res.data.data.inventory || []);
    setMeta(res.data.meta || { page: 1, totalPages: 1 });
  };

  useEffect(() => {
    loadBase();
  }, [storeFilter]);

  useEffect(() => {
    loadList();
  }, [search, storeFilter, stockFilter, sort, page]);

  const handleInitInventory = async (e) => {
    e.preventDefault();
    try {
      await api.post('/inventory', {
        storeId: initForm.storeId,
        productId: initForm.productId,
        totalQuantity: Number(initForm.totalQuantity),
        lowStockThreshold: Number(initForm.lowStockThreshold),
      });
      toast.success('Inventory initialized');
      setInitForm({ ...initForm, productId: '' });
      loadBase();
      loadList();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to initialize inventory');
    }
  };

  const handleStockAction = async (e) => {
    e.preventDefault();
    const { type, item } = actionModal;
    try {
      if (type === 'in') {
        await api.post(`/inventory/${item._id}/stock-in`, {
          quantity: Number(actionForm.quantity),
          reason: actionForm.reason || 'Admin restock',
          notes: actionForm.notes,
        });
      } else if (type === 'out') {
        await api.post(`/inventory/${item._id}/stock-out`, {
          quantity: Number(actionForm.quantity),
          reason: actionForm.reason || 'Stock removed',
          notes: actionForm.notes,
        });
      } else if (type === 'adjust') {
        await api.patch(`/inventory/${item._id}/adjust`, {
          quantity: Number(actionForm.quantity),
          reason: actionForm.reason,
          notes: actionForm.notes,
        });
      } else if (type === 'threshold') {
        await api.patch(`/inventory/${item._id}`, {
          lowStockThreshold: Number(actionForm.quantity),
          reason: 'Updated low stock threshold',
        });
      }
      toast.success('Inventory updated');
      setActionModal({ open: false, type: '', item: null });
      loadBase();
      loadList();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const openHistory = async (item) => {
    try {
      const res = await api.get(`/inventory/${item._id}/movements`, { params: { limit: 30 } });
      setHistoryModal({ open: true, item, movements: res.data.data.movements || [] });
    } catch {
      toast.error('Failed to load stock movements');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-neutral-900">Inventory Management</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total SKUs Tracked" value={summary.totalRecords || 0} icon={Boxes} />
        <StatCard label="Available Units" value={summary.totalAvailable || 0} icon={Plus} accent="green" />
        <StatCard label="Low-Stock Alerts" value={summary.lowStockCount || 0} icon={AlertTriangle} accent="amber" />
        <StatCard label="Out of Stock" value={summary.outOfStockCount || 0} icon={PackageX} />
      </div>

      <form
        onSubmit={handleInitInventory}
        className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3"
      >
        <h2 className="font-bold text-neutral-900 text-sm">Initialize Store Inventory</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <select
            required
            value={initForm.storeId}
            onChange={(e) => setInitForm({ ...initForm, storeId: e.target.value })}
            className="px-3 py-2 border border-neutral-300 rounded-lg text-xs"
          >
            <option value="">Select Store</option>
            {stores.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.code})
              </option>
            ))}
          </select>
          <select
            required
            value={initForm.productId}
            onChange={(e) => setInitForm({ ...initForm, productId: e.target.value })}
            className="px-3 py-2 border border-neutral-300 rounded-lg text-xs"
          >
            <option value="">Select Product</option>
            {products.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name} ({p.sku})
              </option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            required
            placeholder="Initial Quantity"
            value={initForm.totalQuantity}
            onChange={(e) => setInitForm({ ...initForm, totalQuantity: e.target.value })}
            className="px-3 py-2 border border-neutral-300 rounded-lg text-xs"
          />
          <input
            type="number"
            min={0}
            required
            placeholder="Low-Stock Threshold"
            value={initForm.lowStockThreshold}
            onChange={(e) => setInitForm({ ...initForm, lowStockThreshold: e.target.value })}
            className="px-3 py-2 border border-neutral-300 rounded-lg text-xs"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800"
          >
            Add Inventory
          </button>
        </div>
      </form>

      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-neutral-200 flex flex-wrap gap-2.5 items-center justify-between">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search product name or SKU..."
            className="px-3 py-2 border border-neutral-300 rounded-lg text-xs min-w-[200px] flex-1"
          />
          <select
            value={storeFilter}
            onChange={(e) => {
              setStoreFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 border border-neutral-300 rounded-lg text-xs"
          >
            <option value="">All Stores</option>
            {stores.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
          <select
            value={stockFilter}
            onChange={(e) => {
              setStockFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 border border-neutral-300 rounded-lg text-xs"
          >
            <option value="">All Stock Levels</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-3 py-2 border border-neutral-300 rounded-lg text-xs"
          >
            <option value="">Recently Updated</option>
            <option value="quantity_asc">Available: Low to High</option>
            <option value="quantity_desc">Available: High to Low</option>
            <option value="restocked">Last Restocked</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-left text-xs uppercase text-neutral-500">
              <tr>
                <th className="p-3.5">Product</th>
                <th className="p-3.5">Store</th>
                <th className="p-3.5">Total</th>
                <th className="p-3.5">Reserved</th>
                <th className="p-3.5">Available</th>
                <th className="p-3.5">Threshold</th>
                <th className="p-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {inventory.map((inv) => {
                const isLow = inv.availableQuantity <= inv.lowStockThreshold;
                return (
                  <tr key={inv._id}>
                    <td className="p-3.5">
                      <p className="font-semibold text-neutral-900">{inv.productId?.name}</p>
                      <p className="text-xs text-neutral-400">{inv.productId?.sku}</p>
                    </td>
                    <td className="p-3.5 text-xs">{inv.storeId?.name}</td>
                    <td className="p-3.5 font-medium">{inv.totalQuantity ?? inv.availableQuantity}</td>
                    <td className="p-3.5 text-neutral-500">{inv.reservedQuantity}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          inv.availableQuantity === 0
                            ? 'bg-rose-100 text-rose-700'
                            : isLow
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {inv.availableQuantity}
                      </span>
                    </td>
                    <td className="p-3.5 text-xs">{inv.lowStockThreshold}</td>
                    <td className="p-3.5 flex flex-wrap gap-1.5">
                      <button
                        onClick={() => {
                          setActionForm({ quantity: 10, reason: 'Supplier restock', notes: '' });
                          setActionModal({ open: true, type: 'in', item: inv });
                        }}
                        className="px-2 py-1 rounded bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> In
                      </button>
                      <button
                        onClick={() => {
                          setActionForm({ quantity: 1, reason: 'Damaged / expired', notes: '' });
                          setActionModal({ open: true, type: 'out', item: inv });
                        }}
                        className="px-2 py-1 rounded border border-neutral-300 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Minus className="w-3 h-3" /> Out
                      </button>
                      <button
                        onClick={() => {
                          setActionForm({ quantity: 5, reason: 'Audit correction', notes: '' });
                          setActionModal({ open: true, type: 'adjust', item: inv });
                        }}
                        className="px-2 py-1 rounded border border-neutral-300 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Sliders className="w-3 h-3" /> Adjust
                      </button>
                      <button
                        onClick={() => openHistory(inv)}
                        className="px-2 py-1 rounded border border-neutral-300 text-xs font-semibold inline-flex items-center gap-1"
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
        <div className="p-3 border-t border-neutral-100">
          <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
        </div>
      </div>

      <Modal
        open={actionModal.open}
        onClose={() => setActionModal({ open: false, type: '', item: null })}
        title={
          actionModal.type === 'in'
            ? 'Stock In'
            : actionModal.type === 'out'
              ? 'Stock Out'
              : 'Adjust Stock'
        }
      >
        <form onSubmit={handleStockAction} className="space-y-3">
          <p className="text-xs text-neutral-500">
            {actionModal.item?.productId?.name} • {actionModal.item?.storeId?.name}
          </p>
          <input
            type="number"
            required
            value={actionForm.quantity}
            onChange={(e) => setActionForm({ ...actionForm, quantity: e.target.value })}
            placeholder={actionModal.type === 'adjust' ? 'Delta (+/- quantity)' : 'Quantity'}
            className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm"
          />
          <input
            type="text"
            required
            value={actionForm.reason}
            onChange={(e) => setActionForm({ ...actionForm, reason: e.target.value })}
            placeholder="Reason"
            className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-neutral-900 text-white text-sm font-semibold"
          >
            Confirm Update
          </button>
        </form>
      </Modal>

      <Modal
        open={historyModal.open}
        onClose={() => setHistoryModal({ open: false, item: null, movements: [] })}
        title={`Stock Movements — ${historyModal.item?.productId?.name || ''}`}
      >
        <div className="max-h-80 overflow-y-auto divide-y divide-neutral-100 text-xs">
          {historyModal.movements.length === 0 ? (
            <p className="py-6 text-center text-neutral-500">No movements recorded yet.</p>
          ) : (
            historyModal.movements.map((m) => (
              <div key={m._id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-neutral-900">
                    {m.type} ({m.quantity > 0 ? `+${m.quantity}` : m.quantity})
                  </p>
                  <p className="text-neutral-500">{m.reason}</p>
                  <p className="text-[11px] text-neutral-400">
                    {m.performedBy?.name || 'System'} • {formatDateTime(m.createdAt)}
                  </p>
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

