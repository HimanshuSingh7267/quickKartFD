import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Zap, Eye, EyeOff } from 'lucide-react';
import { loginUser } from '../features/auth/authSlice';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = useSelector((s) => s.auth);

  const fromPath = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(loginUser({ email: email.trim(), password }));
    if (loginUser.fulfilled.match(res)) {
      toast.success('Welcome back!');
      const role = res.payload.role;
      const roleDefault =
        role === 'ADMIN'
          ? '/admin'
          : role === 'STORE_MANAGER'
            ? '/store'
            : role === 'DELIVERY_PARTNER'
              ? '/delivery'
              : '/';
      navigate(fromPath || roleDefault, { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-neutral-200 rounded-2xl p-7 shadow-sm">
        <div className="flex items-center gap-2 mb-6">
          <span className="bg-amber-400 text-neutral-900 p-2 rounded-lg">
            <Zap className="w-5 h-5 fill-neutral-900" />
          </span>
          <h1 className="text-2xl font-extrabold text-neutral-900">
            Quick<span className="text-emerald-700">Kart</span>
          </h1>
        </div>

        <h2 className="text-lg font-bold text-neutral-900 mb-1">Sign in to your account</h2>
        <p className="text-sm text-neutral-500 mb-5">Customer, Admin, Store &amp; Delivery login</p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-neutral-900"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-neutral-700">Password</label>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 pr-10 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-neutral-900"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-800"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-neutral-900 text-white font-semibold text-sm hover:bg-neutral-800 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="text-xs text-neutral-500 text-center mt-5">
          New to QuickKart?{' '}
          <Link to="/register" className="font-semibold text-emerald-700 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
