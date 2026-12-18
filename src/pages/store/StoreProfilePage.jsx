import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api } from '../../services/api';

export function StoreProfilePage() {
  const [store, setStore] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const res = await api.get('/store-manager/profile');
    setStore(res.data.data.store);
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggleAcceptance = async () => {
    setSaving(true);
    try {
      const next = store.isAcceptingOrders === false;
      const res = await api.patch('/store-manager/profile/order-acceptance', {
        isAcceptingOrders: next,
      });
      setStore(res.data.data.store);
      toast.success(next ? 'Store is now accepting orders' : 'Store orders paused');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  };

  if (!store) return <div className="py-10 text-sm text-neutral-500">Loading store profile...</div>;

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-xl font-bold text-neutral-900">Store Profile &amp; Availability</h1>
      <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-neutral-900">{store.name}</h2>
            <p className="text-xs text-neutral-500">Code: {store.code}</p>
          </div>
          <button
            onClick={handleToggleAcceptance}
            disabled={saving}
            className={`px-4 py-2 rounded-lg text-xs font-bold ${
              store.isAcceptingOrders !== false
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'bg-rose-600 text-white hover:bg-rose-700'
            }`}
          >
            {store.isAcceptingOrders !== false ? 'Accepting Orders (Click to Pause)' : 'Paused (Click to Resume)'}
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 text-xs">
          <div>
            <p className="text-neutral-500">Address</p>
            <p className="font-medium text-neutral-900">
              {store.address}, {store.city}, {store.state} - {store.pincode}
            </p>
          </div>
          <div>
            <p className="text-neutral-500">Contact</p>
            <p className="font-medium text-neutral-900">
              {store.phone} {store.email ? `• ${store.email}` : ''}
            </p>
          </div>
          <div>
            <p className="text-neutral-500">Operating Hours</p>
            <p className="font-medium text-neutral-900">
              {store.openingTime} – {store.closingTime}
            </p>
          </div>
          <div>
            <p className="text-neutral-500">Service Radius</p>
            <p className="font-medium text-neutral-900">{store.serviceRadiusKm} km</p>
          </div>
        </div>
      </div>
    </div>
  );
}

