import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '../../services/api';
import { formatDateTime, formatINR } from '../../utils/format';
import { EmptyState, StatusBadge } from '../../components/ui';

export function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/orders/my-orders');
      setOrders(res.data.data.orders || []);
    } catch {
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCancel = async (id) => {
    try {
      await api.patch(`/orders/${id}/cancel`, { reason: 'Cancelled by customer' });
      toast.success('Order cancelled');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel order');
    }
  };

  if (loading) return <div className="py-12 text-center text-sm text-neutral-500">Loading orders...</div>;
  if (orders.length === 0) return <EmptyState title="No orders yet" description="Your placed orders will appear here." />;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-neutral-900">My Orders</h1>
      <div className="space-y-3">
        {orders.map((order) => (
          <div key={order._id} className="bg-white border border-neutral-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-neutral-900">{order.orderNumber}</span>
                <StatusBadge status={order.status} />
              </div>
              <p className="text-xs text-neutral-500 mt-1">
                {formatDateTime(order.createdAt)} • {order.items?.length} item(s) • {order.paymentMethod}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-extrabold text-neutral-900">{formatINR(order.totalPaise)}</span>
              <Link
                to={`/orders/${order._id}`}
                className="px-3.5 py-2 rounded-lg bg-neutral-900 text-white text-xs font-semibold"
              >
                Track Order
              </Link>
              {['PLACED', 'CONFIRMED', 'PREPARING'].includes(order.status) && (
                <button
                  onClick={() => handleCancel(order._id)}
                  className="px-3 py-2 rounded-lg border border-rose-300 text-rose-600 text-xs font-semibold hover:bg-rose-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
