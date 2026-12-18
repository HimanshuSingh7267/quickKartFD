import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2, Circle } from 'lucide-react';
import { api } from '../../services/api';
import { getSocket } from '../../services/socket';
import { formatDateTime, formatINR } from '../../utils/format';
import { StatusBadge } from '../../components/ui';

const STEPS = [
  'PLACED',
  'CONFIRMED',
  'PREPARING',
  'PACKED',
  'ASSIGNED',
  'PICKED_UP',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];

export function OrderTrackingPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [upiId, setUpiId] = useState('');
  const [payingUpi, setPayingUpi] = useState(false);
  const [payingRzp, setPayingRzp] = useState(false);

  const loadOrder = async () => {
    try {
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data.data.order);
    } catch {
      toast.error('Order not found');
    }
  };

  const handleConfirmUpi = async (e) => {
    e.preventDefault();
    if (!/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
      toast.error('Enter a valid UPI ID (e.g. name@upi)');
      return;
    }
    setPayingUpi(true);
    try {
      await api.post('/payments/upi/confirm', { orderId: order._id, upiId: upiId.trim() });
      toast.success('UPI payment confirmed!');
      await loadOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || 'UPI confirmation failed');
    } finally {
      setPayingUpi(false);
    }
  };

  const handleRazorpayRetry = async () => {
    setPayingRzp(true);
    try {
      const res = await api.post('/payments/create-order', { orderId: order._id });
      const { razorpayOrder, keyId, mockMode } = res.data.data;
      if (!mockMode && window.Razorpay) {
        const rzp = new window.Razorpay({
          key: keyId,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          name: 'QuickKart',
          order_id: razorpayOrder.id,
          handler: async (response) => {
            await api.post('/payments/verify', {
              orderId: order._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            toast.success('Payment verified!');
            loadOrder();
          },
        });
        rzp.open();
      } else {
        toast.success(`Razorpay order ${razorpayOrder.id} ready (test/mock mode)`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to initiate Razorpay payment');
    } finally {
      setPayingRzp(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await api.post(`/orders/${order._id}/cancel`, { reason: 'Cancelled by customer' });
      toast.success('Order cancelled');
      loadOrder();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel order');
    }
  };

  useEffect(() => {
    loadOrder();
    const socket = getSocket();
    if (socket) {
      socket.emit('join:order', id);
      const handler = (payload) => {
        if (String(payload.orderId) === String(id)) {
          loadOrder();
        }
      };
      socket.on('order:status', handler);
      return () => socket.off('order:status', handler);
    }
  }, [id]);

  if (!order) return <div className="py-12 text-center text-sm text-neutral-500">Loading tracking...</div>;

  const currentIdx = STEPS.indexOf(order.status);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-neutral-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-neutral-500">Order Number</p>
          <h1 className="text-xl font-extrabold text-neutral-900">{order.orderNumber}</h1>
          <p className="text-xs text-neutral-500 mt-1">Placed on {formatDateTime(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={order.status} />
          <StatusBadge status={order.paymentStatus} />
          {['PLACED', 'CONFIRMED', 'PREPARING'].includes(order.status) && (
            <button
              onClick={handleCancelOrder}
              className="px-3 py-1.5 rounded-lg border border-rose-300 text-rose-600 text-xs font-semibold hover:bg-rose-50"
            >
              Cancel Order
            </button>
          )}
        </div>
      </div>

      {order.paymentMethod === 'RAZORPAY' && order.paymentStatus === 'PENDING' && order.status !== 'CANCELLED' && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-neutral-900">Complete Razorpay Payment</h2>
            <p className="text-xs text-neutral-600">
              Amount due: <strong>{formatINR(order.totalPaise)}</strong>
            </p>
          </div>
          <button
            onClick={handleRazorpayRetry}
            disabled={payingRzp}
            className="px-4 py-2 rounded-lg bg-neutral-900 text-white text-xs font-bold hover:bg-neutral-800 disabled:opacity-50"
          >
            {payingRzp ? 'Initiating...' : 'Pay with Razorpay'}
          </button>
        </div>
      )}

      {order.paymentMethod === 'UPI' && order.paymentStatus === 'PENDING' && order.status !== 'CANCELLED' && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-neutral-900">Complete UPI Payment</h2>
              <p className="text-xs text-neutral-600">
                Pay <strong>{formatINR(order.totalPaise)}</strong> via Google Pay, PhonePe, Paytm or BHIM UPI to confirm your order.
              </p>
            </div>
            <a
              href={`upi://pay?pa=quickkart@upi&pn=QuickKart&am=${(order.totalPaise / 100).toFixed(2)}&cu=INR&tn=${order.orderNumber}`}
              className="px-3.5 py-2 rounded-lg bg-neutral-900 text-white text-xs font-semibold"
            >
              Open UPI App
            </a>
          </div>
          <form onSubmit={handleConfirmUpi} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              required
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="Confirm your UPI ID (e.g. yourname@upi)"
              className="flex-1 px-3 py-2 bg-white border border-neutral-300 rounded-lg text-xs"
            />
            <button
              type="submit"
              disabled={payingUpi}
              className="px-4 py-2 rounded-lg bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 disabled:opacity-50"
            >
              {payingUpi ? 'Confirming...' : 'Confirm UPI Payment'}
            </button>
          </form>
        </div>
      )}

      {order.status !== 'CANCELLED' && (
        <div className="bg-white border border-neutral-200 rounded-2xl p-6">
          <h2 className="text-sm font-bold text-neutral-900 mb-4">Live Delivery Progress</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {STEPS.map((step, idx) => {
              const done = idx <= currentIdx;
              return (
                <div key={step} className="flex flex-col items-center text-center">
                  {done ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-700" />
                  ) : (
                    <Circle className="w-6 h-6 text-neutral-300" />
                  )}
                  <span className={`text-[11px] mt-1.5 font-semibold ${done ? 'text-neutral-900' : 'text-neutral-400'}`}>
                    {step.replace(/_/g, ' ')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white border border-neutral-200 rounded-2xl p-5">
          <h3 className="font-bold text-neutral-900 mb-3">Items</h3>
          <div className="divide-y divide-neutral-100 text-sm">
            {order.items.map((item, i) => (
              <div key={i} className="py-2.5 flex justify-between">
                <span>
                  {item.name} × {item.quantity}
                </span>
                <span className="font-semibold">{formatINR(item.lineTotalPaise)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-neutral-200 mt-3 pt-3 flex justify-between font-extrabold">
            <span>Total</span>
            <span>{formatINR(order.totalPaise)}</span>
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-2xl p-5 space-y-3 text-sm">
          <h3 className="font-bold text-neutral-900">Delivery Details</h3>
          <p className="text-neutral-700">
            <strong>{order.addressSnapshot?.fullName}</strong> ({order.addressSnapshot?.phone})
          </p>
          <p className="text-neutral-600">
            {order.addressSnapshot?.line1}, {order.addressSnapshot?.city} - {order.addressSnapshot?.pincode}
          </p>
          {order.deliveryPartnerId && (
            <p className="text-xs bg-neutral-100 p-2.5 rounded-lg">
              Delivery Partner: <strong>{order.deliveryPartnerId.name}</strong> ({order.deliveryPartnerId.phone})
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

