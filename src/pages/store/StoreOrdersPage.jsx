import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '../../services/api';
import { getSocket } from '../../services/socket';
import { formatDateTime, formatINR } from '../../utils/format';
import { EmptyState, Modal, Pagination, StatusBadge } from '../../components/ui';

export function StoreOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [rejectModal, setRejectModal] = useState({ open: false, orderId: null });
  const [rejectReason, setRejectReason] = useState('');

  const load = async () => {
    try {
      const res = await api.get('/store-manager/orders', {
        params: {
          search: search || undefined,
          status: statusFilter || undefined,
          page,
          limit: 12,
        },
      });
      setOrders(res.data.data.orders || []);
      setMeta(res.data.meta || { page: 1, totalPages: 1 });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load store orders');
    }
  };

  useEffect(() => {
    load();
    const socket = getSocket();
    if (socket) {
      socket.on('order:new', load);
      socket.on('order:status', load);
      return () => {
        socket.off('order:new', load);
        socket.off('order:status', load);
      };
    }
  }, [search, statusFilter, page]);

  const handleAccept = async (orderId) => {
    try {
      await api.patch(`/store-manager/orders/${orderId}/accept`);
      toast.success('Order accepted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Accept failed');
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/store-manager/orders/${rejectModal.orderId}/reject`, {
        reason: rejectReason,
      });
      toast.success('Order rejected');
      setRejectModal({ open: false, orderId: null });
      setRejectReason('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reject failed');
    }
  };

  const updateStatus = async (orderId, status) => {
    try {
      await api.patch(`/store-manager/orders/${orderId}/status`, { status });
      toast.success(`Order moved to ${status}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Status update failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-neutral-900">Store Orders</h1>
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
            {['PLACED', 'CONFIRMED', 'PREPARING', 'PACKED', 'ASSIGNED', 'DELIVERED', 'CANCELLED'].map(
              (s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              )
            )}
          </select>
        </div>
      </div>

      {orders.length === 0 ? (
        <EmptyState title="No store orders found" />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div
              key={o._id}
              className="bg-white border border-neutral-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-neutral-900">{o.orderNumber}</span>
                  <StatusBadge status={o.status} />
                  <StatusBadge status={o.paymentStatus} />
                </div>
                <p className="text-xs text-neutral-500 mt-1">
                  {o.customerId?.name} • {o.items?.length} items • {formatINR(o.totalPaise)} •{' '}
                  {formatDateTime(o.createdAt)}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  to={`/store/orders/${o._id}`}
                  className="px-3 py-1.5 rounded-lg border border-neutral-300 text-xs font-semibold"
                >
                  Details
                </Link>
                {o.status === 'PLACED' && (
                  <>
                    <button
                      onClick={() => handleAccept(o._id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold"
                    >
                      Accept Order
                    </button>
                    <button
                      onClick={() => setRejectModal({ open: true, orderId: o._id })}
                      className="px-3 py-1.5 rounded-lg border border-rose-300 text-rose-600 text-xs font-semibold"
                    >
                      Reject
                    </button>
                  </>
                )}
                {o.status === 'CONFIRMED' && (
                  <button
                    onClick={() => updateStatus(o._id, 'PREPARING')}
                    className="px-3 py-1.5 rounded-lg bg-neutral-900 text-white text-xs font-semibold"
                  >
                    Start Preparing
                  </button>
                )}
                {o.status === 'PREPARING' && (
                  <button
                    onClick={() => updateStatus(o._id, 'PACKED')}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 text-neutral-900 text-xs font-bold"
                  >
                    Mark Packed
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />

      <Modal
        open={rejectModal.open}
        onClose={() => setRejectModal({ open: false, orderId: null })}
        title="Reject Order"
      >
        <form onSubmit={handleRejectSubmit} className="space-y-3">
          <textarea
            required
            minLength={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Mandatory rejection reason (e.g. item damaged)..."
            className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm"
            rows={3}
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-rose-600 text-white text-sm font-semibold"
          >
            Confirm Reject
          </button>
        </form>
      </Modal>
    </div>
  );
}
