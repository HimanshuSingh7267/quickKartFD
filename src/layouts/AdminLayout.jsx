import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Boxes,
  Users,
  CreditCard,
  BarChart3,
  Tag,
  LogOut,
  Menu,
  X,
  Zap,
} from 'lucide-react';
import { logoutUser } from '../features/auth/authSlice';
import { NotificationBell } from '../components/notifications/NotificationBell';

const navGroups = [
  {
    title: 'Overview',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
    ],
  },
  {
    title: 'User Management',
    items: [{ to: '/admin/users', label: 'Users, Managers & Partners', icon: Users }],
  },
  {
    title: 'Store & Catalog',
    items: [
      { to: '/admin/catalog', label: 'Stores, Categories & Products', icon: Package },
      { to: '/admin/inventory', label: 'Inventory Management', icon: Boxes },
    ],
  },
  {
    title: 'Orders & Finance',
    items: [
      { to: '/admin/orders', label: 'Orders & Delivery', icon: ShoppingBag },
      { to: '/admin/payments', label: 'Payments & Refunds', icon: CreditCard },
      { to: '/admin/coupons-logs', label: 'Coupons & Audit Logs', icon: Tag },
    ],
  },
];

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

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
          <Link to="/admin" className="flex items-center gap-2">
            <span className="bg-amber-400 text-neutral-900 p-1.5 rounded-lg">
              <Zap className="w-4 h-4 fill-neutral-900" />
            </span>
            <span className="font-bold text-lg">QuickKart Admin</span>
          </Link>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-neutral-400">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-4 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="px-3.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                {group.title}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-amber-400 text-neutral-900 font-semibold'
                          : 'text-neutral-300 hover:bg-neutral-800'
                      }`
                    }
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-neutral-800 flex items-center justify-between">
          <div className="truncate">
            <p className="text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-xs text-neutral-400">Administrator</p>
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
        <header className="h-16 bg-white border-b border-neutral-200 px-4 lg:px-6 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-neutral-700 hover:bg-neutral-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-sm font-semibold text-neutral-600">Operations Control Center</span>
          <div className="flex items-center gap-3">
            <NotificationBell />
            <Link to="/" className="text-xs font-semibold text-emerald-700 hover:underline">
              View Storefront
            </Link>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
