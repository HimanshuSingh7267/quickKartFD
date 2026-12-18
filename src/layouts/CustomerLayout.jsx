import { useEffect, useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ShoppingCart,
  MapPin,
  Bell,
  User,
  LogOut,
  Package,
  Zap,
} from 'lucide-react';
import { fetchCart } from '../features/cart/cartSlice';
import { fetchStores, setSelectedStoreId } from '../features/products/productSlice';
import { fetchNotifications, markAllRead } from '../features/notifications/notificationSlice';
import { logoutUser } from '../features/auth/authSlice';

export function CustomerLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { itemCount } = useSelector((s) => s.cart);
  const { stores, selectedStoreId } = useSelector((s) => s.products);
  const { items: notifications, unreadCount } = useSelector((s) => s.notifications);
  const [showNotif, setShowNotif] = useState(false);

  useEffect(() => {
    dispatch(fetchStores());
    if (user) {
      dispatch(fetchCart());
      dispatch(fetchNotifications());
    }
  }, [dispatch, user]);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50">
      <header className="sticky top-0 z-40 bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2">
              <span className="bg-amber-400 text-neutral-900 p-1.5 rounded-lg">
                <Zap className="w-5 h-5 fill-neutral-900" />
              </span>
              <span className="font-extrabold text-xl tracking-tight text-neutral-900">
                Quick<span className="text-emerald-700">Kart</span>
              </span>
            </Link>

            <div className="hidden md:flex items-center gap-1.5 bg-neutral-100 px-3 py-1.5 rounded-lg text-xs">
              <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
              <select
                value={selectedStoreId}
                onChange={(e) => dispatch(setSelectedStoreId(e.target.value))}
                className="bg-transparent font-medium text-neutral-800 focus:outline-none"
                aria-label="Select store"
              >
                {stores.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.city})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <>
                <Link
                  to="/orders"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-neutral-700 hover:bg-neutral-100"
                >
                  <Package className="w-4 h-4" /> Orders
                </Link>

                <div className="relative">
                  <button
                    onClick={() => {
                      setShowNotif(!showNotif);
                      if (unreadCount > 0) dispatch(markAllRead());
                    }}
                    className="relative p-2 rounded-lg text-neutral-700 hover:bg-neutral-100"
                    aria-label="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-600" />
                    )}
                  </button>
                  {showNotif && (
                    <div className="absolute right-0 mt-2 w-80 bg-white border border-neutral-200 rounded-xl shadow-lg p-3 z-50">
                      <p className="text-xs font-bold uppercase text-neutral-500 mb-2">
                        Notifications
                      </p>
                      <div className="max-h-64 overflow-y-auto space-y-2">
                        {notifications.length === 0 ? (
                          <p className="text-xs text-neutral-500 py-4 text-center">
                            No notifications yet
                          </p>
                        ) : (
                          notifications.slice(0, 8).map((n) => (
                            <div key={n._id} className="p-2 rounded-lg bg-neutral-50 text-xs">
                              <p className="font-semibold text-neutral-900">{n.title}</p>
                              <p className="text-neutral-600">{n.message}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <Link
                  to="/profile"
                  className="p-2 rounded-lg text-neutral-700 hover:bg-neutral-100"
                  aria-label="Profile"
                >
                  <User className="w-5 h-5" />
                </Link>

                <button
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-neutral-600 hover:bg-neutral-100"
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg bg-neutral-900 text-white text-sm font-semibold hover:bg-neutral-800"
              >
                Login
              </Link>
            )}

            <Link
              to="/cart"
              className="flex items-center gap-2 bg-emerald-700 text-white px-3.5 py-2 rounded-lg text-sm font-bold hover:bg-emerald-800"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{itemCount}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        <Outlet />
      </main>

      <footer className="bg-neutral-900 text-neutral-400 text-xs py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="font-semibold text-white">QuickKart — 10-Minute Grocery Delivery</p>
          <p>Built with MERN Stack, Redux Toolkit, Socket.IO &amp; Razorpay</p>
        </div>
      </footer>
    </div>
  );
}

