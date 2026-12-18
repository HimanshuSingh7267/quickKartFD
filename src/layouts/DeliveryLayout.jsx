import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Bike, History, Bell, LogOut, Zap } from 'lucide-react';
import { logoutUser } from '../features/auth/authSlice';
import { fetchNotifications, markAllRead } from '../features/notifications/notificationSlice';

export function DeliveryLayout() {
  const [showNotif, setShowNotif] = useState(false);
  const { user } = useSelector((s) => s.auth);
  const { items: notifications, unreadCount } = useSelector((s) => s.notifications);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-neutral-50">
      <header className="bg-neutral-900 text-white h-16 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="bg-amber-400 text-neutral-900 p-1.5 rounded-lg">
            <Zap className="w-4 h-4 fill-neutral-900" />
          </span>
          <span className="font-bold">QuickKart Partner</span>
        </div>

        <nav className="flex items-center gap-2">
          <NavLink
            to="/delivery"
            end
            className={({ isActive }) =>
              `px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                isActive ? 'bg-amber-400 text-neutral-900' : 'text-neutral-300 hover:bg-neutral-800'
              }`
            }
          >
            <Bike className="w-4 h-4" /> Active
          </NavLink>
          <NavLink
            to="/delivery/history"
            className={({ isActive }) =>
              `px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                isActive ? 'bg-amber-400 text-neutral-900' : 'text-neutral-300 hover:bg-neutral-800'
              }`
            }
          >
            <History className="w-4 h-4" /> History
          </NavLink>

          <div className="relative">
            <button
              onClick={() => {
                setShowNotif((v) => !v);
                if (unreadCount > 0) dispatch(markAllRead());
              }}
              className="relative p-2 rounded-lg text-neutral-300 hover:bg-neutral-800"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>
            {showNotif && (
              <div className="absolute right-0 mt-2 w-72 bg-white text-neutral-900 border border-neutral-200 rounded-xl shadow-lg p-3 z-50">
                <p className="text-xs font-bold uppercase text-neutral-500 mb-2">Notifications</p>
                <div className="max-h-56 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-neutral-400 py-3 text-center">No notifications</p>
                  ) : (
                    notifications.slice(0, 6).map((n) => (
                      <div key={n._id} className="p-2 rounded bg-neutral-50 text-xs">
                        <p className="font-semibold">{n.title}</p>
                        <p className="text-neutral-600">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <span className="hidden sm:inline text-xs text-neutral-400 ml-1">{user?.name}</span>
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-neutral-400 hover:bg-neutral-800"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </nav>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 lg:p-6">
        <Outlet />
      </main>
    </div>
  );
}
