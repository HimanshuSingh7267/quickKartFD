import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api } from '../../services/api';
import { formatDateTime, formatINR } from '../../utils/format';

export function AdminCouponsLogsPage() {
  const [coupons, setCoupons] = useState([]);
  const [logs, setLogs] = useState([]);
  const [code, setCode] = useState('');
  const [discountValue, setDiscountValue] = useState(5000);

  const load = async () => {
    const [cRes, lRes] = await Promise.all([api.get('/coupons'), api.get('/admin/logs')]);
    setCoupons(cRes.data.data.coupons || []);
    setLogs(lRes.data.data.auditLogs || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', {
        code,
        discountType: 'FLAT',
        discountValue: Number(discountValue),
        minOrderPaise: 19900,
        validUntil: new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
      });
      toast.success('Coupon created');
      setCode('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error creating coupon');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-neutral-900">Coupons &amp; Audit Logs</h1>

      <form onSubmit={handleCreateCoupon} className="bg-white border border-neutral-200 rounded-xl p-5 flex flex-wrap gap-3">
        <input
          required
          placeholder="Coupon Code (e.g. SAVE50)"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
        />
        <input
          type="number"
          required
          placeholder="Flat Discount (paise)"
          value={discountValue}
          onChange={(e) => setDiscountValue(e.target.value)}
          className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
        />
        <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-semibold">
          Create Flat Coupon
        </button>
      </form>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <h2 className="font-bold text-neutral-900 mb-3">Active Coupons</h2>
          <div className="space-y-2 text-sm">
            {coupons.map((c) => (
              <div key={c._id} className="p-3 rounded-lg bg-neutral-50 flex justify-between">
                <span className="font-bold">{c.code}</span>
                <span>
                  {c.discountType === 'FLAT' ? formatINR(c.discountValue) : `${c.discountValue}%`} off
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <h2 className="font-bold text-neutral-900 mb-3">Recent Audit Logs</h2>
          <div className="space-y-2 text-xs max-h-80 overflow-y-auto">
            {logs.map((l) => (
              <div key={l._id} className="p-2.5 rounded-lg bg-neutral-50 border border-neutral-100">
                <p className="font-bold text-neutral-800">{l.action} • {l.entityType}</p>
                <p className="text-neutral-500">
                  By {l.actorId?.name || l.actorRole} • {formatDateTime(l.createdAt)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

