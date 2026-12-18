import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api } from '../../services/api';
import { formatDateTime, formatINR } from '../../utils/format';
import { Pagination, StatusBadge } from '../../components/ui';

const STATUS_OPTIONS = [
  '',
  'PLACED',
  'CONFIRMED',
  'PREPARING',
  'PACKED',
  'ASSIGNED',
  'PICKED_UP',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

export function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [partners, setPartners] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedPartner, setSelectedPartner] = useState({});

  const load = async () => {
    const [oRes, uRes] = await Promise.all([
      api.get('/orders', {
        params: {
          status: statusFilter || undefined,
          search: search || undefined,
          page,
          limit: 15,
        },
      }),
      api.get('/admin/users', { params: { role: 'DELIVERY_PARTNER' } }),
    ]);
    setOrders(oRes.data.data.orders || []);
    setMeta(oRes.data.meta || { page: 1, totalPages: 1 });
    setPartners(uRes.data.data.users || []);
  };

  useEffect(() => {
    load();
  }, [page, statusFilter, search]);

  const handleAssign = async (orderId) => {
    const partnerId = selectedPartner[orderId];
    if (!partnerId) {
      toast.error('Select a delivery partner');
      return;
    }
    try {
      await api.post(`/admin/orders/${orderId}/assign-delivery`, { deliveryPartnerId: partnerId });
      toast.success('Delivery partner assigned');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed');
    }
  };

  const handleRefund = async (orderId) => {
    if (!window.confirm('Issue full refund for this order?')) return;
    try {
      await api.post(`/payments/${orderId}/refund`, { reason: 'Admin initiated refund' });
      toast.success('Refund processed');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Refund failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-neutral-900">Orders, Payments &amp; Delivery</h1>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search order #..."
            className="px-3 py-1.5 bg-white border border-neutral-300 rounded-lg text-xs"
          />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-1.5 bg-white border border-neutral-300 rounded-lg text-xs"
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.filter(Boolean).map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-neutral-50 border-b border-neutral-200 text-xs uppercase text-neutral-500">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Store</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="px-4 py-3">
                  <p className="font-bold">{o.orderNumber}</p>
                  <p className="text-xs text-neutral-500">{formatDateTime(o.createdAt)}</p>
                </td>
                <td className="px-4 py-3">{o.customerId?.name}</td>
                <td className="px-4 py-3">{o.storeId?.name}</td>
                <td className="px-4 py-3 font-semibold">{formatINR(o.totalPaise)}</td>
                <td className="px-4 py-3">
                  <p className="text-xs font-semibold">{o.paymentMethod}</p>
                  <StatusBadge status={o.paymentStatus} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={o.status} />
                </td>
                <td className="px-4 py-3 space-y-1.5">
                  {o.status === 'PACKED' ? (
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedPartner[o._id] || ''}
                        onChange={(e) => setSelectedPartner({ ...selectedPartner, [o._id]: e.target.value })}
                        className="px-2 py-1 border border-neutral-300 rounded text-xs"
                      >
                        <option value="">Select partner</option>
                        {partners.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleAssign(o._id)}
                        className="px-2.5 py-1 rounded bg-neutral-900 text-white text-xs font-semibold"
                      >
                        Assign
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-neutral-500 block">
                      {o.deliveryPartnerId?.name || '—'}
                    </span>
                  )}
                  {o.paymentStatus === 'PAID' && o.paymentMethod !== 'COD' && (
                    <button
                      onClick={() => handleRefund(o._id)}
                      className="px-2.5 py-1 rounded border border-rose-300 text-rose-600 text-xs font-semibold hover:bg-rose-50"
                    >
                      Refund
                    </button>
                  )}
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
