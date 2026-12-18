import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  ClipboardList,
  Boxes,
  AlertTriangle,
  Package,
  BarChart3,
  Store,
  Bell,
  LogOut,
  Menu,
  X,
  Zap,
} from 'lucide-react';
import { logoutUser } from '../features/auth/authSlice';
import { fetchNotifications, markAllRead } from '../features/notifications/notificationSlice';
import { api } from '../services/api';

const navItems = [
  { to: '/store/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/store/orders', label: 'Orders', icon: ClipboardList },
  { to: '/store/inventory', label: 'Inventory', icon: Boxes, end: true },
  { to: '/store/inventory/low-stock', label: 'Low Stock', icon: AlertTriangle },
  { to: '/store/products', label: 'Products', icon: Package },
  { to: '/store/reports', label: 'Reports', icon: BarChart3 },
  { to: '/store/profile', label: 'Store Profile', icon: Store },
];

export function StoreLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [storeInfo, setStoreInfo] = useState(null);
  const [showNotif, setShowNotif] = useState(false);
  const { user } = useSelector((s) => s.auth);
  const { items: notifications, unreadCount } = useSelector((s) => s.notifications);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    api
      .get('/store-manager/profile')
      .then((res) => setStoreInfo(res.data.data.store))
      .catch(() => setStoreInfo(null));
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-neutral-50">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-neutral-900 text-neutral-100 flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <span className="bg-amber-400 text-neutral-900 p-1.5 rounded-lg">
              <Zap className="w-4 h-4 fill-neutral-900" />
            </span>
            <span className="font-bold text-lg">Store Manager</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-neutral-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                  isActive
                    ? 'bg-amber-400 text-neutral-900 font-semibold'
                    : 'text-neutral-300 hover:bg-neutral-800'
                }`
              }
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-neutral-800 flex items-center justify-between">
          <div className="truncate">
            <p className="text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-xs text-neutral-400">Store Manager</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-neutral-400 hover:bg-neutral-800 hover:text-white"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-neutral-200 px-4 lg:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-neutral-700 hover:bg-neutral-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <p className="text-sm font-bold text-neutral-900">
                {storeInfo ? `${storeInfo.name} (${storeInfo.code})` : 'Dark Store Operations'}
              </p>
              {storeInfo && (
                <span
                  className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    storeInfo.isAcceptingOrders !== false
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {storeInfo.isAcceptingOrders !== false ? 'Accepting Orders' : 'Orders Paused'}
                </span>
              )}
            </div>
          </div>

          <div className="relative">
            <button
              onClick={() => {
                setShowNotif((v) => !v);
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
                <p className="text-xs font-bold uppercase text-neutral-500 mb-2">Store Notifications</p>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-neutral-400 py-4 text-center">No notifications</p>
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
        </header>
        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
