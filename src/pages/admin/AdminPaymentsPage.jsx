import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api } from '../../services/api';
import { formatDateTime, formatINR } from '../../utils/format';
import { StatusBadge } from '../../components/ui';

export function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);

  const load = async () => {
    const res = await api.get('/admin/payments');
    setPayments(res.data.data.payments || []);
  };

  useEffect(() => {
    load();
  }, []);

  const handleRefund = async (paymentId) => {
    if (!window.confirm('Issue full refund for this payment?')) return;
    try {
      await api.post(`/admin/payments/${paymentId}/refund`, { reason: 'Admin refund' });
      toast.success('Refund processed');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Refund failed');
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-neutral-900">Payments &amp; Refunds</h1>
      <div className="bg-white border border-neutral-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-neutral-50 border-b border-neutral-200 text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {payments.map((p) => (
              <tr key={p._id}>
                <td className="px-4 py-3 font-bold">{p.orderId?.orderNumber || '—'}</td>
                <td className="px-4 py-3 text-xs">{p.customerId?.name}</td>
                <td className="px-4 py-3 text-xs font-semibold">{p.method}</td>
                <td className="px-4 py-3 font-semibold">{formatINR(p.amountPaise)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={p.status} />
                </td>
                <td className="px-4 py-3 text-xs text-neutral-500">{formatDateTime(p.createdAt)}</td>
                <td className="px-4 py-3">
                  {p.status === 'PAID' && p.method !== 'COD' ? (
                    <button
                      onClick={() => handleRefund(p._id)}
                      className="px-2.5 py-1 rounded border border-rose-300 text-rose-600 text-xs font-semibold hover:bg-rose-50"
                    >
                      Refund
                    </button>
                  ) : (
                    <span className="text-xs text-neutral-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

