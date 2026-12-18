import { useEffect, useState } from 'react';
import {
  Users,
  ShoppingBag,
  IndianRupee,
  Store,
  Package,
  Bike,
  AlertTriangle,
  Clock,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { api } from '../../services/api';
import { formatINR } from '../../utils/format';
import { StatCard } from '../../components/ui';

export function AdminDashboardPage() {
  const [overview, setOverview] = useState(null);
  const [sales, setSales] = useState([]);
  const [topProducts, setTopProducts] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/admin/dashboard/overview'),
      api.get('/admin/dashboard/sales'),
      api.get('/admin/reports/products'),
    ]).then(([ov, sl, pr]) => {
      setOverview(ov.data.data);
      setSales(sl.data.data.sales || []);
      setTopProducts(pr.data.data.topProducts || []);
    });
  }, []);

  if (!overview) return <div className="py-10 text-sm text-neutral-500">Loading analytics...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-neutral-900">Admin Dashboard Overview</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Net Revenue" value={formatINR(overview.totalRevenuePaise)} icon={IndianRupee} accent="green" />
        <StatCard label="Total Orders" value={overview.totalOrders} icon={ShoppingBag} />
        <StatCard label="Total Customers" value={overview.totalCustomers} icon={Users} />
        <StatCard label="Active / Total Stores" value={`${overview.activeStores} / ${overview.totalStores}`} icon={Store} accent="amber" />
        <StatCard label="Total Products" value={overview.totalProducts} icon={Package} />
        <StatCard label="Online / Total Partners" value={`${overview.activeDeliveryPartners} / ${overview.totalDeliveryPartners}`} icon={Bike} accent="green" />
        <StatCard label="Pending / Preparing" value={`${overview.pendingOrders} / ${overview.preparingOrders}`} icon={Clock} accent="amber" />
        <StatCard label="Low Stock Alerts" value={overview.lowStockCount} icon={AlertTriangle} />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Out for Delivery" value={overview.outForDeliveryOrders} icon={Bike} />
        <StatCard label="Completed Orders" value={overview.completedOrders} icon={CheckCircle2} accent="green" />
        <StatCard label="Cancelled Orders" value={overview.cancelledOrders} icon={XCircle} />
        <StatCard label="Pending COD Collection" value={formatINR(overview.pendingCodPaise)} icon={IndianRupee} accent="amber" />
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-5">
        <h2 className="font-bold text-neutral-900 mb-3 text-sm">Financial Revenue Breakdown</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs">
          <div className="p-3 rounded-lg bg-neutral-50">
            <p className="text-neutral-500">Gross Non-Cancelled</p>
            <p className="font-bold text-sm mt-1">{formatINR(overview.grossSalesPaise)}</p>
          </div>
          <div className="p-3 rounded-lg bg-emerald-50">
            <p className="text-emerald-700">Paid Online (Razorpay/UPI)</p>
            <p className="font-bold text-sm mt-1 text-emerald-900">{formatINR(overview.paidOnlineRevenuePaise)}</p>
          </div>
          <div className="p-3 rounded-lg bg-emerald-50">
            <p className="text-emerald-700">Collected COD</p>
            <p className="font-bold text-sm mt-1 text-emerald-900">{formatINR(overview.collectedCodPaise)}</p>
          </div>
          <div className="p-3 rounded-lg bg-amber-50">
            <p className="text-amber-700">Pending COD</p>
            <p className="font-bold text-sm mt-1 text-amber-900">{formatINR(overview.pendingCodPaise)}</p>
          </div>
          <div className="p-3 rounded-lg bg-rose-50">
            <p className="text-rose-700">Total Refunded</p>
            <p className="font-bold text-sm mt-1 text-rose-900">{formatINR(overview.refundedPaise)}</p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <h2 className="font-bold text-neutral-900 mb-3">Daily Sales</h2>
          <div className="divide-y divide-neutral-100 text-sm">
            {sales.length === 0 ? (
              <p className="text-neutral-500 text-xs py-4">No sales data yet</p>
            ) : (
              sales.map((s) => (
                <div key={s._id} className="py-2.5 flex justify-between">
                  <span className="text-neutral-600">
                    {s._id} ({s.ordersCount} orders)
                  </span>
                  <span className="font-bold">{formatINR(s.revenuePaise)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <h2 className="font-bold text-neutral-900 mb-3">Top Selling Products</h2>
          <div className="divide-y divide-neutral-100 text-sm">
            {topProducts.length === 0 ? (
              <p className="text-neutral-500 text-xs py-4">No product sales yet</p>
            ) : (
              topProducts.map((p) => (
                <div key={p._id} className="py-2.5 flex justify-between">
                  <span className="text-neutral-700">
                    {p.name} ({p.unitsSold} units)
                  </span>
                  <span className="font-bold">{formatINR(p.revenuePaise)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
