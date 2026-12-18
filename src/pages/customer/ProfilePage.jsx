import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { setUser } from '../../features/auth/authSlice';

export function ProfilePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [addresses, setAddresses] = useState([]);

  const loadAddresses = async () => {
    const res = await api.get('/addresses');
    setAddresses(res.data.data.addresses || []);
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const res = await api.patch('/users/me', { name, phone });
      dispatch(setUser(res.data.data.user));
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    }
  };

  const handleDeleteAddr = async (id) => {
    await api.delete(`/addresses/${id}`);
    toast.success('Address removed');
    loadAddresses();
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <form onSubmit={handleSave} className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-neutral-900">Profile Settings</h2>
        <div>
          <label className="text-xs font-semibold text-neutral-600">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full mt-1 px-3 py-2 border border-neutral-300 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-neutral-600">Email</label>
          <input
            value={user?.email || ''}
            disabled
            className="w-full mt-1 px-3 py-2 border border-neutral-200 bg-neutral-100 rounded-lg text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-neutral-600">Phone</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full mt-1 px-3 py-2 border border-neutral-300 rounded-lg text-sm"
          />
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-lg bg-neutral-900 text-white text-sm font-semibold">
          Save Changes
        </button>
      </form>

      <div className="bg-white border border-neutral-200 rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-bold text-neutral-900">Saved Addresses</h2>
        {addresses.map((a) => (
          <div key={a._id} className="p-3.5 rounded-xl border border-neutral-200 flex items-start justify-between text-xs">
            <div>
              <p className="font-bold text-neutral-900">{a.label} — {a.fullName}</p>
              <p className="text-neutral-600">{a.line1}, {a.city} - {a.pincode}</p>
            </div>
            <button onClick={() => handleDeleteAddr(a._id)} className="text-neutral-400 hover:text-rose-600">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
