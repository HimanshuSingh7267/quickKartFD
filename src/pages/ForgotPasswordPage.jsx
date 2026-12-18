import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Zap, Mail, ArrowLeft } from 'lucide-react';
import { api } from '../services/api';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sentMessage, setSentMessage] = useState('');
  const [devToken, setDevToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSentMessage('');
    setDevToken('');
    try {
      const res = await api.post('/auth/forgot-password', { email });
      const data = res.data?.data || {};
      setSentMessage(data.message || 'If the account exists, a reset link has been generated.');
      if (data.devResetToken) {
        setDevToken(data.devResetToken);
      }
      toast.success('Reset request submitted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to process request');
    } finally {
      setLoading(false);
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

        <h2 className="text-lg font-bold text-neutral-900 mb-1">Forgot your password?</h2>
        <p className="text-sm text-neutral-500 mb-5">
          Enter your registered email to receive a password reset token.
        </p>

        {sentMessage && (
          <div className="mb-4 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-2">
            <p>{sentMessage}</p>
            {devToken && (
              <div className="pt-1 border-t border-emerald-200">
                <p className="font-semibold">Development Reset Token:</p>
                <code className="block break-all bg-white p-1.5 rounded border border-emerald-200 mt-1 text-[11px]">
                  {devToken}
                </code>
                <Link
                  to={`/reset-password?token=${encodeURIComponent(devToken)}`}
                  className="inline-block mt-2 font-bold text-emerald-700 hover:underline"
                >
                  Continue to Reset Password →
                </Link>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-neutral-300 text-sm focus:outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-neutral-900 text-white font-semibold text-sm hover:bg-neutral-800 disabled:opacity-50"
          >
            {loading ? 'Sending...' : 'Send Reset Instructions'}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

