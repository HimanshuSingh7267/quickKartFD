import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import {
  fetchNotifications,
  markAllRead,
  markNotificationRead,
  pushNotification,
} from '../../features/notifications/notificationSlice';
import { getSocket } from '../../services/socket';
import { formatDateTime } from '../../utils/format';

export function NotificationBell({ dark = false }) {
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { items, unreadCount, loading } = useSelector((s) => s.notifications);

  useEffect(() => {
    if (!user) return;
    dispatch(fetchNotifications());
    const socket = getSocket();
    if (!socket) return;

    const onNotif = (notif) => dispatch(pushNotification(notif));
    const onReconnect = () => dispatch(fetchNotifications());

    socket.on('notification:new', onNotif);
    socket.on('connect', onReconnect);
    return () => {
      socket.off('notification:new', onNotif);
      socket.off('connect', onReconnect);
    };
  }, [dispatch, user]);

  const handleItemClick = async (n) => {
    if (!n.isRead) {
      await dispatch(markNotificationRead(n._id));
    }
    setOpen(false);

    const role = user?.role;
    if (n.type?.includes('ORDER') && n.data?.orderId) {
      if (role === 'ADMIN') navigate('/admin/orders');
      else if (role === 'STORE_MANAGER') navigate(`/store/orders/${n.data.orderId}`);
      else if (role === 'CUSTOMER') navigate(`/orders/${n.data.orderId}`);
    } else if (n.type === 'LOW_STOCK_ALERT') {
      if (role === 'ADMIN') navigate('/admin/inventory');
      else if (role === 'STORE_MANAGER') navigate('/store/inventory/low-stock');
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`relative p-2 rounded-lg ${
          dark ? 'text-neutral-300 hover:bg-neutral-800' : 'text-neutral-700 hover:bg-neutral-100'
        }`}
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white text-neutral-900 border border-neutral-200 rounded-xl shadow-lg p-3 z-50">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-bold uppercase text-neutral-500">
              Notifications ({unreadCount})
            </p>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => dispatch(markAllRead())}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
              >
                <CheckCheck className="w-3.5 h-3.5" /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto space-y-2">
            {loading ? (
              <p className="text-xs text-neutral-400 py-4 text-center">Loading...</p>
            ) : items.length === 0 ? (
              <p className="text-xs text-neutral-400 py-4 text-center">No notifications yet</p>
            ) : (
              items.slice(0, 12).map((n) => (
                <button
                  key={n._id}
                  type="button"
                  onClick={() => handleItemClick(n)}
                  className={`w-full text-left p-2.5 rounded-lg text-xs border transition-colors ${
                    n.isRead
                      ? 'bg-neutral-50 border-neutral-100 text-neutral-600'
                      : 'bg-amber-50 border-amber-200 text-neutral-900'
                  }`}
                >
                  <p className="font-semibold">{n.title}</p>
                  <p className="text-neutral-600 mt-0.5">{n.message}</p>
                  <p className="text-[10px] text-neutral-400 mt-1">{formatDateTime(n.createdAt)}</p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

