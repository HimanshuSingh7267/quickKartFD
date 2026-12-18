import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Bike, Clock, CheckCircle2, IndianRupee } from 'lucide-react';
import { api } from '../../services/api';
import { getSocket } from '../../services/socket';
import { formatINR } from '../../utils/format';
import { EmptyState, Modal, StatCard, StatusBadge } from '../../components/ui';

export function DeliveryDashboardPage() {
  const { user } = useSelector((s) => s.auth);
  const [deliveries, setDeliveries] = useState([]);
  const [stats, setStats] = useState({
    activeCount: 0,
    pendingCount: 0,
    completedTodayCount: 0,
    totalEarningsPaise: 0,
  });
  const [available, setAvailable] = useState(user?.isAvailable ?? true);
  const [rejectModal, setRejectModal] = useState({ open: false, id: null });
  const [rejectReason, setRejectReason] = useState('');

  const load = async () => {
    const [aRes, dRes] = await Promise.all([
      api.get('/delivery/assignments'),
      api.get('/delivery/dashboard'),
    ]);
    setDeliveries(aRes.data.data.deliveries || []);
    setStats(dRes.data.data);
    if (dRes.data.data.isAvailable !== undefined) {
      setAvailable(dRes.data.data.isAvailable);
    }
  };

  useEffect(() => {
    load();
    const socket = getSocket();
    if (socket) {
      socket.on('delivery:assigned', load);
      return () => socket.off('delivery:assigned', load);
    }
  }, []);

  const toggleAvailability = async () => {
    const next = !available;
    try {
      await api.patch('/delivery/availability', { isAvailable: next });
      setAvailable(next);
      toast.success(next ? 'You are now Online' : 'You are now Offline');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update availability');
    }
  };

  const handleAccept = async (id) => {
    try {
      await api.post(`/delivery/assignments/${id}/accept`);
      toast.success('Assignment accepted');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Accept failed');
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/delivery/assignments/${rejectModal.id}/reject`, {
        reason: rejectReason || 'Unavailable',
      });
      toast.success('Assignment rejected');
      setRejectModal({ open: false, id: null });
      setRejectReason('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reject failed');
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await api.patch(`/delivery/orders/${orderId}/status`, { status });
      toast.success(`Updated to ${status.replace(/_/g, ' ')}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-neutral-200 rounded-xl p-5 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-neutral-900">Delivery Partner Dashboard</h1>
          <p className="text-xs text-neutral-500">Manage assigned pickups and live deliveries</p>
        </div>
        <button
          onClick={toggleAvailability}
          className={`px-4 py-2 rounded-lg text-xs font-bold ${
            available ? 'bg-emerald-700 text-white' : 'bg-neutral-200 text-neutral-700'
          }`}
        >
          {available ? 'ONLINE' : 'OFFLINE'}
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Pending Acceptance" value={stats.pendingCount} icon={Clock} accent="amber" />
        <StatCard label="Active Deliveries" value={stats.activeCount} icon={Bike} />
        <StatCard label="Completed Today" value={stats.completedTodayCount} icon={CheckCircle2} accent="green" />
        <StatCard label="Total Earnings" value={formatINR(stats.totalEarningsPaise)} icon={IndianRupee} accent="green" />
      </div>

      {deliveries.length === 0 ? (
        <EmptyState title="No active delivery assignments" description="New assignments will appear here in real time." />
      ) : (
        <div className="space-y-4">
          {deliveries.map((d) => (
            <div key={d._id} className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-neutral-900">{d.orderId?.orderNumber}</span>
                <div className="flex items-center gap-2">
                  <StatusBadge status={d.status} />
                  <Link
                    to={`/delivery/assignments/${d._id}`}
                    className="px-2.5 py-1 rounded border border-neutral-300 text-xs font-semibold"
                  >
                    Details
                  </Link>
                </div>
              </div>
              <div className="text-xs text-neutral-600 space-y-1">
                <p><strong>Store:</strong> {d.storeId?.name} ({d.storeId?.address})</p>
                <p>
                  <strong>Customer:</strong> {d.customerId?.name} ({d.orderId?.addressSnapshot?.phone})
                </p>
                <p>
                  <strong>Drop Address:</strong> {d.orderId?.addressSnapshot?.line1}, {d.orderId?.addressSnapshot?.city}
                </p>
                <p><strong>Amount:</strong> {formatINR(d.orderId?.totalPaise)} ({d.orderId?.paymentMethod})</p>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {d.status === 'PENDING_ACCEPTANCE' && (
                  <>
                    <button
                      onClick={() => handleAccept(d._id)}
                      className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-semibold"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => setRejectModal({ open: true, id: d._id })}
                      className="px-4 py-2 rounded-lg border border-rose-300 text-rose-600 text-xs font-semibold"
                    >
                      Reject
                    </button>
                  </>
                )}
                {d.status === 'ACCEPTED' && (
                  <button
                    onClick={() => updateOrderStatus(d.orderId._id, 'PICKED_UP')}
                    className="px-4 py-2 rounded-lg bg-neutral-900 text-white text-xs font-semibold"
                  >
                    Confirm Pickup
                  </button>
                )}
                {d.status === 'PICKED_UP' && (
                  <button
                    onClick={() => updateOrderStatus(d.orderId._id, 'OUT_FOR_DELIVERY')}
                    className="px-4 py-2 rounded-lg bg-amber-400 text-neutral-900 text-xs font-bold"
                  >
                    Out for Delivery
                  </button>
                )}
                {d.status === 'OUT_FOR_DELIVERY' && (
                  <button
                    onClick={() => updateOrderStatus(d.orderId._id, 'DELIVERED')}
                    className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold"
                  >
                    Mark Delivered
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={rejectModal.open}
        onClose={() => setRejectModal({ open: false, id: null })}
        title="Reject Delivery Assignment"
      >
        <form onSubmit={handleRejectSubmit} className="space-y-3">
          <input
            type="text"
            required
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Reason for rejection..."
            className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm"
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
