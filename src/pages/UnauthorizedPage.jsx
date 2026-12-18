import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ShieldAlert } from 'lucide-react';

export function UnauthorizedPage() {
  const { user } = useSelector((s) => s.auth);

  const roleHome = {
    ADMIN: '/admin',
    STORE_MANAGER: '/store',
    DELIVERY_PARTNER: '/delivery',
    CUSTOMER: '/',
  };

  const homePath = user ? roleHome[user.role] || '/' : '/login';

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-neutral-200 rounded-2xl p-8 text-center shadow-sm">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-extrabold text-neutral-900">403 — Access Denied</h1>
        <p className="text-sm text-neutral-500 mt-2">
          You do not have permission to view this page with your current role
          {user?.role ? ` (${user.role})` : ''}.
        </p>
        <Link
          to={homePath}
          className="inline-block mt-6 px-5 py-2.5 rounded-xl bg-neutral-900 text-white text-sm font-semibold hover:bg-neutral-800"
        >
          Go to My Dashboard
        </Link>
      </div>
    </div>
  );
}

