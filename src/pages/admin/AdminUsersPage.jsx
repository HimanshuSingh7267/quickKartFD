import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/ui';

export function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'DELIVERY_PARTNER',
    assignedStoreId: '',
  });

  const load = async () => {
    const [uRes, sRes] = await Promise.all([
      api.get('/admin/users', { params: { role: roleFilter || undefined } }),
      api.get('/stores'),
    ]);
    setUsers(uRes.data.data.users || []);
    setStores(sRes.data.data.stores || []);
  };

  useEffect(() => {
    load();
  }, [roleFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', form);
      toast.success('User created');
      setForm({ name: '', email: '', phone: '', password: '', role: 'DELIVERY_PARTNER', assignedStoreId: '' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create user');
    }
  };

  const handleToggleActive = async (u) => {
    try {
      await api.patch(`/admin/users/${u._id}`, { isActive: !u.isActive });
      toast.success(`User ${u.isActive ? 'deactivated' : 'activated'}`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-neutral-900">Users, Store Managers &amp; Partners</h1>

      <form onSubmit={handleCreate} className="bg-white border border-neutral-200 rounded-xl p-5 grid sm:grid-cols-3 gap-3">
        <input
          required
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
        />
        <input
          required
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
        />
        <input
          required
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
        />
        <select
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
          className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
        >
          <option value="DELIVERY_PARTNER">Delivery Partner</option>
          <option value="STORE_MANAGER">Store Manager</option>
          <option value="ADMIN">Admin</option>
        </select>
        {form.role === 'STORE_MANAGER' && (
          <select
            value={form.assignedStoreId}
            onChange={(e) => setForm({ ...form, assignedStoreId: e.target.value })}
            className="px-3 py-2 border border-neutral-300 rounded-lg text-sm"
          >
            <option value="">Assign Store</option>
            {stores.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name}
              </option>
            ))}
          </select>
        )}
        <button type="submit" className="px-4 py-2 rounded-lg bg-neutral-900 text-white text-sm font-semibold">
          Create Staff Account
        </button>
      </form>

      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {['', 'CUSTOMER', 'STORE_MANAGER', 'DELIVERY_PARTNER', 'ADMIN'].map((r) => (
              <button
                key={r || 'ALL'}
                onClick={() => setRoleFilter(r)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  roleFilter === r
                    ? 'bg-neutral-900 text-white border-neutral-900'
                    : 'bg-white text-neutral-700 border-neutral-300'
                }`}
              >
                {r ? r.replace(/_/g, ' ') : 'All Users'}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="px-3 py-1.5 border border-neutral-300 rounded-lg text-xs"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-xs uppercase text-neutral-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Store</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredUsers.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-2.5 font-semibold">{u.name}</td>
                  <td className="px-4 py-2.5 text-neutral-600">{u.email}</td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={u.role} />
                  </td>
                  <td className="px-4 py-2.5 text-xs text-neutral-500">{u.assignedStoreId?.name || '—'}</td>
                  <td className="px-4 py-2.5">
                    <StatusBadge status={u.isActive ? 'CONFIRMED' : 'CANCELLED'} />
                  </td>
                  <td className="px-4 py-2.5">
                    <button
                      onClick={() => handleToggleActive(u)}
                      className="px-2.5 py-1 rounded border border-neutral-300 text-xs font-semibold hover:bg-neutral-100"
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
