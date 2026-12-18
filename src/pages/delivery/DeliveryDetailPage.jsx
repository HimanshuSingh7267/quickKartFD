import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/ui';
import { formatINR } from '../../utils/format';

export function DeliveryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [delivery, setDelivery] = useState(null);

  useEffect(() => {
    api
      .get(`/delivery/assignments/${id}`)
      .then((res) => setDelivery(res.data.data.delivery))
      .catch((err) => toast.error(err.response?.data?.message || 'Assignment not found'));
  }, [id]);

  if (!delivery) return <div className="py-10 text-sm text-neutral-500">Loading delivery details...</div>;

  const order = delivery.orderId;

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Assignments
      </button>

      <div className="bg-white border border-neutral-200 rounded-xl p-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-neutral-900">{order?.orderNumber}</h1>
          <p className="text-xs text-neutral-500">Partner Earning: {formatINR(delivery.partnerEarningPaise)}</p>
        </div>
        <StatusBadge status={delivery.status} />
      </div>

      <div className="grid md:grid-cols-2 gap-6 text-sm">
        <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-2">
          <h2 className="font-bold text-neutral-900">Pickup Store</h2>
          <p className="font-semibold">{delivery.storeId?.name}</p>
          <p className="text-xs text-neutral-600">{delivery.storeId?.address}, {delivery.storeId?.city}</p>
          <p className="text-xs text-neutral-600">Phone: {delivery.storeId?.phone}</p>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5 space-y-2">
          <h2 className="font-bold text-neutral-900">Customer Drop</h2>
          <p className="font-semibold">{order?.addressSnapshot?.fullName || delivery.customerId?.name}</p>
          <p className="text-xs text-neutral-600">Phone: {order?.addressSnapshot?.phone || delivery.customerId?.phone}</p>
          <p className="text-xs text-neutral-600">
            {order?.addressSnapshot?.line1}, {order?.addressSnapshot?.city} - {order?.addressSnapshot?.pincode}
          </p>
          <p className="text-xs font-bold text-neutral-900 pt-1">
            Order Amount: {formatINR(order?.totalPaise)} ({order?.paymentMethod})
          </p>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-5">
        <h2 className="font-bold text-neutral-900 mb-3 text-sm">Items ({order?.items?.length || 0})</h2>
        <div className="divide-y divide-neutral-100 text-xs">
          {order?.items?.map((item, idx) => (
            <div key={idx} className="py-2 flex justify-between">
              <span>{item.name} ({item.unit}) × {item.quantity}</span>
              <span className="font-semibold">{formatINR(item.lineTotalPaise)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

