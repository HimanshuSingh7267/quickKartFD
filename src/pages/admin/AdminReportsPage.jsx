import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { formatINR } from '../../utils/format';

export function AdminReportsPage() {
  const [byMethod, setByMethod] = useState([]);
  const [storeStats, setStoreStats] = useState([]);
  const [partnerStats, setPartnerStats] = useState([]);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get('/admin/reports/revenue'),
      api.get('/admin/reports/stores'),
      api.get('/admin/reports/deliveries'),
      api.get('/admin/settings'),
    ]).then(([rev, st, dl, cfg]) => {
      setByMethod(rev.data.data.byPaymentMethod || []);
      setStoreStats(st.data.data.storeStats || []);
      setPartnerStats(dl.data.data.partnerStats || []);
      setSettings(cfg.data.data.settings || null);
    });
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-neutral-900">Reports, Analytics &amp; Platform Settings</h1>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <h2 className="font-bold text-neutral-900 mb-3 text-sm">Revenue by Payment Method</h2>
          <div className="divide-y divide-neutral-100 text-sm">
            {byMethod.map((m) => (
              <div key={m._id} className="py-2.5 flex justify-between">
                <span className="font-semibold">{m._id} ({m.count} orders)</span>
                <span className="font-bold">{formatINR(m.revenuePaise)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <h2 className="font-bold text-neutral-900 mb-3 text-sm">Store Performance</h2>
          <div className="divide-y divide-neutral-100 text-sm">
            {storeStats.map((s) => (
              <div key={s._id} className="py-2.5 flex justify-between">
                <span className="font-semibold">{s.store?.name || 'Store'} ({s.ordersCount} orders)</span>
                <span className="font-bold">{formatINR(s.revenuePaise)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <h2 className="font-bold text-neutral-900 mb-3 text-sm">Delivery Partner Performance</h2>
          <div className="divide-y divide-neutral-100 text-sm">
            {partnerStats.length === 0 ? (
              <p className="text-xs text-neutral-500 py-3">No delivery partner metrics yet</p>
            ) : (
              partnerStats.map((p) => (
                <div key={p._id} className="py-2.5 flex justify-between">
                  <span className="font-semibold">
                    {p.partner?.name || 'Partner'} ({p.deliveredCount}/{p.totalAssigned} delivered)
                  </span>
                  <span className="font-bold text-emerald-700">{formatINR(p.earningsPaise)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {settings && (
          <div className="bg-white border border-neutral-200 rounded-xl p-5">
            <h2 className="font-bold text-neutral-900 mb-3 text-sm">Platform Configuration</h2>
            <div className="space-y-2 text-xs text-neutral-600">
              <div className="flex justify-between">
                <span>Currency</span>
                <strong className="text-neutral-900">{settings.paymentCurrency}</strong>
              </div>
              <div className="flex justify-between">
                <span>COD Enabled</span>
                <strong className="text-neutral-900">{settings.codEnabled ? 'Yes' : 'No'}</strong>
              </div>
              <div className="flex justify-between">
                <span>COD Max Order Amount</span>
                <strong className="text-neutral-900">{formatINR(settings.codMaxOrderAmountPaise)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Reservation TTL</span>
                <strong className="text-neutral-900">{settings.reservationTtlMinutes} mins</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

