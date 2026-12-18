import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  PackageCheck,
  AlertTriangle,
  Clock,
  IndianRupee,
  CheckCircle2,
  PackageX,
  ShoppingBag,
} from 'lucide-react';
import { api } from '../../services/api';
import { StatCard, StatusBadge } from '../../components/ui';
import { formatDateTime, formatINR } from '../../utils/format';

export function StoreDashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/store-manager/dashboard')
      .then((res) => setData(res.data.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load store dashboard'));
  }, []);

  if (error) {
    return (
      <div className="bg-amber-50 border border-amber-300 rounded-xl p-6 text-sm text-amber-900">
        <p className="font-bold">Store Configuration Required</p>
        <p className="mt-1">{error}</p>
      </div>
    );
  }
  if (!data) return <div className="py-10 text-sm text-neutral-500">Loading store dashboard...</div>;

  const { cards, statusCounts, recentOrders, lowStockAlerts } = data;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-neutral-900">Store Operations Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Orders Today" value={cards.totalOrdersToday} icon={ShoppingBag} />
        <StatCard label="New Orders (Placed)" value={cards.newOrders} icon={Clock} accent="amber" />
        <StatCard label="In Preparation" value={cards.preparingOrders} icon={ClipboardList} />
        <StatCard label="Ready for Pickup" value={cards.readyForPickup} icon={PackageCheck} accent="green" />
        <StatCard label="Completed Today" value={cards.completedOrdersToday} icon={CheckCircle2} accent="green" />
        <StatCard label="Sales Today" value={formatINR(cards.totalSalesTodayPaise)} icon={IndianRupee} accent="green" />
        <StatCard label="Low Stock Products" value={cards.lowStockCount} icon={AlertTriangle} accent="amber" />
        <StatCard label="Out of Stock" value={cards.outOfStockCount} icon={PackageX} />
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-5">
        <h2 className="text-sm font-bold text-neutral-900 mb-3">Order Status Overview</h2>
        <div className="flex flex-wrap gap-2">
          {Object.entries(statusCounts).map(([status, count]) => (
            <div key={status} className="px-3 py-2 rounded-lg bg-neutral-50 border border-neutral-200 text-xs">
              <span className="font-semibold text-neutral-600">{status.replace(/_/g, ' ')}:</span>{' '}
              <strong className="text-neutral-900">{count}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-neutral-900">Recent Orders</h2>
            <Link to="/store/orders" className="text-xs font-semibold text-emerald-700 hover:underline">
              View All
            </Link>
          </div>
          <div className="divide-y divide-neutral-100 text-xs">
            {recentOrders.length === 0 ? (
              <p className="py-6 text-center text-neutral-400">No recent orders</p>
            ) : (
              recentOrders.map((o) => (
                <div key={o._id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-neutral-900">{o.orderNumber}</p>
                    <p className="text-neutral-500">
                      {o.customerId?.name} • {o.items?.length} items • {formatDateTime(o.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{formatINR(o.totalPaise)}</span>
                    <StatusBadge status={o.status} />
                    <Link
                      to={`/store/orders/${o._id}`}
                      className="px-2 py-1 rounded border border-neutral-300 font-semibold"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-neutral-900">Inventory Alerts</h2>
            <Link to="/store/inventory/low-stock" className="text-xs font-semibold text-rose-600 hover:underline">
              Manage Low Stock
            </Link>
          </div>
          <div className="divide-y divide-neutral-100 text-xs">
            {lowStockAlerts.length === 0 ? (
              <p className="py-6 text-center text-neutral-400">All inventory levels healthy</p>
            ) : (
              lowStockAlerts.map((inv) => (
                <div key={inv._id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-neutral-900">{inv.productId?.name}</p>
                    <p className="text-neutral-500">
                      {inv.productId?.sku} • Threshold: {inv.lowStockThreshold}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold ${
                      inv.availableQuantity === 0 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {inv.availableQuantity} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
