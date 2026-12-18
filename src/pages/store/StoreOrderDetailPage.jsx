import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/ui';
import { formatDateTime, formatINR } from '../../utils/format';

export function StoreOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);

  const load = async () => {
    try {
      const res = await api.get(`/store-manager/orders/${id}`);
      setOrder(res.data.data.order);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order not found');
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  if (!order) return <div className="py-10 text-sm text-neutral-500">Loading order details...</div>;

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </button>

      <div className="bg-white border border-neutral-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-neutral-900">{order.orderNumber}</h1>
          <p className="text-xs text-neutral-500 mt-1">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={order.status} />
          <StatusBadge status={order.paymentStatus} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-3 text-sm">
          <h2 className="font-bold text-neutral-900">Items ({order.items?.length})</h2>
          <div className="divide-y divide-neutral-100">
            {order.items?.map((item, i) => (
              <div key={i} className="py-2 flex justify-between">
                <span>
                  {item.name} ({item.unit}) × {item.quantity}
                </span>
                <span className="font-semibold">{formatINR(item.lineTotalPaise)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-neutral-200 pt-3 space-y-1 text-xs text-neutral-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatINR(order.subtotalPaise)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee</span>
              <span>{formatINR(order.deliveryFeePaise)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax</span>
              <span>{formatINR(order.taxPaise)}</span>
            </div>
            <div className="flex justify-between font-bold text-sm text-neutral-900 pt-1">
              <span>Grand Total</span>
              <span>{formatINR(order.totalPaise)}</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-4 text-sm">
          <div>
            <h2 className="font-bold text-neutral-900 mb-1">Delivery Address</h2>
            <p className="font-medium">{order.addressSnapshot?.fullName}</p>
            <p className="text-neutral-600 text-xs">{order.addressSnapshot?.phone}</p>
            <p className="text-neutral-600 text-xs mt-1">
              {order.addressSnapshot?.line1}, {order.addressSnapshot?.city} - {order.addressSnapshot?.pincode}
            </p>
          </div>
          <div>
            <h2 className="font-bold text-neutral-900 mb-2">Status History</h2>
            <div className="space-y-1.5 text-xs">
              {order.statusHistory?.map((h, i) => (
                <div key={i} className="p-2 rounded bg-neutral-50 flex justify-between">
                  <span>
                    <strong>{h.status}</strong> — {h.note}
                  </span>
                  <span className="text-neutral-400">{formatDateTime(h.timestamp)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

