import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Trash2, Plus, Minus, Tag, MapPin } from 'lucide-react';
import { api } from '../../services/api';
import { fetchCart, updateCartItem, removeCartItem, clearCart, resetCart } from '../../features/cart/cartSlice';
import { formatINR } from '../../utils/format';
import { EmptyState, Modal } from '../../components/ui';

export function CartCheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, subtotalPaise, storeId, pricing } = useSelector((s) => s.cart);
  const { selectedStoreId } = useSelector((s) => s.products);

  const [addresses, setAddresses] = useState([]);
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [upiId, setUpiId] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [placing, setPlacing] = useState(false);
  const [addrModal, setAddrModal] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    line1: '',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110001',
  });

  const loadAddresses = async () => {
    try {
      const res = await api.get('/addresses');
      const list = res.data.data.addresses || [];
      setAddresses(list);
      if (list.length > 0 && !selectedAddressId) {
        const def = list.find((a) => a.isDefault) || list[0];
        setSelectedAddressId(def._id);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    dispatch(fetchCart());
    loadAddresses();
    api
      .get('/coupons/available')
      .then((res) => setAvailableCoupons(res.data.data.coupons || []))
      .catch(() => {});
  }, [dispatch]);

  const handleApplyCoupon = async () => {
    try {
      await api.post('/cart/apply-coupon', { code: couponCode });
      toast.success(couponCode ? 'Coupon applied' : 'Coupon removed');
      dispatch(fetchCart());
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/addresses', newAddr);
      toast.success('Address saved');
      setAddrModal(false);
      await loadAddresses();
      setSelectedAddressId(res.data.data.address._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save address');
    }
  };

  const handleCheckout = async () => {
    if (!selectedAddressId) {
      toast.error('Please select or add a delivery address');
      return;
    }
    if (paymentMethod === 'UPI' && !/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
      toast.error('Please enter a valid UPI ID (e.g. name@upi)');
      return;
    }
    setPlacing(true);
    try {
      const res = await api.post(
        '/orders/checkout',
        {
          storeId: storeId || selectedStoreId,
          addressId: selectedAddressId,
          paymentMethod,
          upiId: paymentMethod === 'UPI' ? upiId.trim() : undefined,
          couponCode: couponCode || undefined,
        },
        { headers: { 'Idempotency-Key': `web-${Date.now()}` } }
      );
      const { order } = res.data.data;

      if (paymentMethod === 'RAZORPAY') {
        await api.post('/payments/create-order', { orderId: order._id });
        toast.success('Order created! Complete Razorpay test payment in order view.');
      } else if (paymentMethod === 'UPI') {
        toast.success('Order created! Complete your UPI payment.');
      } else {
        toast.success('Order placed successfully!');
      }

      dispatch(resetCart());
      navigate(`/orders/${order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <EmptyState
        title="Your QuickKart cart is empty"
        description="Add fresh groceries from the catalog to get started."
        action={
          <button
            onClick={() => navigate('/')}
            className="px-5 py-2.5 rounded-xl bg-neutral-900 text-white text-sm font-semibold"
          >
            Browse Products
          </button>
        }
      />
    );
  }

  const deliveryFee = pricing ? pricing.deliveryFeePaise : subtotalPaise >= 49900 ? 0 : 2500;
  const tax = pricing ? pricing.taxAmountPaise : Math.round(subtotalPaise * 0.05);
  const couponDiscount = pricing?.couponDiscountPaise || 0;
  const estTotal = pricing ? pricing.grandTotalPaise : subtotalPaise + deliveryFee + tax;

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        <div className="bg-white border border-neutral-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-neutral-900">Cart Items ({items.length})</h2>
            <button
              type="button"
              onClick={() => dispatch(clearCart())}
              className="text-xs font-semibold text-rose-600 hover:underline"
            >
              Clear Cart
            </button>
          </div>
          <div className="divide-y divide-neutral-100">
            {items.map((item) => (
              <div key={item.productId} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img
                    src={item.product?.images?.[0] || 'https://placehold.co/80x80?text=QK'}
                    alt={item.product?.name}
                    className="w-14 h-14 rounded-lg object-cover bg-neutral-100"
                  />
                  <div>
                    <p className="font-semibold text-sm text-neutral-900">{item.product?.name}</p>
                    <p className="text-xs text-neutral-500">
                      {item.product?.unit} • {formatINR(item.product?.pricePaise)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-neutral-300 rounded-lg">
                    <button
                      onClick={() =>
                        dispatch(updateCartItem({ productId: item.productId, quantity: item.quantity - 1 }))
                      }
                      className="p-1.5 hover:bg-neutral-100"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                    <button
                      onClick={() =>
                        dispatch(updateCartItem({ productId: item.productId, quantity: item.quantity + 1 }))
                      }
                      className="p-1.5 hover:bg-neutral-100"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="font-bold text-sm w-16 text-right">
                    {formatINR(item.lineTotalPaise)}
                  </p>
                  <button
                    onClick={() => dispatch(removeCartItem(item.productId))}
                    className="text-neutral-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-neutral-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-700" /> Delivery Address
            </h2>
            <button
              onClick={() => setAddrModal(true)}
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              + Add New Address
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {addresses.map((addr) => (
              <label
                key={addr._id}
                className={`p-3.5 rounded-xl border cursor-pointer text-xs ${
                  selectedAddressId === addr._id
                    ? 'border-emerald-700 bg-emerald-50/40'
                    : 'border-neutral-200 hover:border-neutral-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-neutral-900">{addr.label}</span>
                  <input
                    type="radio"
                    name="address"
                    checked={selectedAddressId === addr._id}
                    onChange={() => setSelectedAddressId(addr._id)}
                  />
                </div>
                <p className="font-medium text-neutral-800">{addr.fullName}</p>
                <p className="text-neutral-600">
                  {addr.line1}, {addr.city} - {addr.pincode}
                </p>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="bg-white border border-neutral-200 rounded-2xl p-5 space-y-4">
          <h2 className="text-lg font-bold text-neutral-900">Order Summary</h2>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Tag className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Coupon code"
                className="w-full pl-9 pr-3 py-2 border border-neutral-300 rounded-lg text-xs"
              />
            </div>
            <button
              onClick={handleApplyCoupon}
              className="px-3.5 py-2 rounded-lg bg-neutral-900 text-white text-xs font-semibold"
            >
              Apply
            </button>
          </div>

          {availableCoupons.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {availableCoupons.map((c) => (
                <button
                  key={c._id}
                  type="button"
                  onClick={() => setCouponCode(c.code)}
                  className="px-2 py-1 rounded bg-amber-50 border border-amber-200 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                >
                  {c.code}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-2 text-sm border-t border-neutral-100 pt-3">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal</span>
              <span>{formatINR(subtotalPaise)}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <span>Coupon Discount</span>
                <span>-{formatINR(couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-neutral-600">
              <span>Delivery Fee</span>
              <span>{deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</span>
            </div>
            <div className="flex justify-between text-neutral-600">
              <span>Est. Taxes (5%)</span>
              <span>{formatINR(tax)}</span>
            </div>
            <div className="flex justify-between font-extrabold text-neutral-900 text-base border-t border-neutral-100 pt-2">
              <span>Total</span>
              <span>{formatINR(estTotal)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-neutral-700">Payment Method</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'COD', label: 'Cash on Delivery' },
                { id: 'UPI', label: 'UPI Pay' },
                { id: 'RAZORPAY', label: 'Razorpay' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id)}
                  className={`py-2 px-1.5 rounded-lg text-xs font-bold border ${
                    paymentMethod === m.id
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'bg-white text-neutral-700 border-neutral-300'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {paymentMethod === 'UPI' && (
              <div className="pt-2 space-y-1.5">
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="Enter UPI ID (e.g. yourname@upi)"
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-xs focus:outline-none focus:border-neutral-900"
                />
                <p className="text-[11px] text-neutral-500">
                  Supports Google Pay, PhonePe, Paytm &amp; BHIM UPI
                </p>
              </div>
            )}
          </div>

          <button
            onClick={handleCheckout}
            disabled={placing}
            className="w-full py-3 rounded-xl bg-emerald-700 text-white font-bold text-sm hover:bg-emerald-800 disabled:opacity-50"
          >
            {placing ? 'Placing Order...' : `Place Order • ${formatINR(estTotal)}`}
          </button>
        </div>
      </div>

      <Modal open={addrModal} onClose={() => setAddrModal(false)} title="Add Delivery Address">
        <form onSubmit={handleAddAddress} className="space-y-3">
          <input
            required
            placeholder="Full Name"
            value={newAddr.fullName}
            onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
            className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm"
          />
          <input
            required
            placeholder="Phone Number"
            value={newAddr.phone}
            onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
            className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm"
          />
          <input
            required
            placeholder="Address Line 1"
            value={newAddr.line1}
            onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
            className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-sm"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              required
              placeholder="City"
              value={newAddr.city}
              onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
              className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
            />
            <input
              required
              placeholder="State"
              value={newAddr.state}
              onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
              className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
            />
            <input
              required
              placeholder="Pincode"
              value={newAddr.pincode}
              onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
              className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
            />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-lg bg-emerald-700 text-white font-semibold text-sm">
            Save Address
          </button>
        </form>
      </Modal>
    </div>
  );
}
