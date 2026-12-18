import { useEffect, useState } from 'react';
import { ShoppingBag, CheckCircle2, XCircle, IndianRupee } from 'lucide-react';
import { api } from '../../services/api';
import { StatCard } from '../../components/ui';
import { formatINR } from '../../utils/format';

export function StoreReportsPage() {
  const [report, setReport] = useState(null);

  useEffect(() => {
    api.get('/store-manager/reports').then((res) => setReport(res.data.data));
  }, []);

  if (!report) return <div className="py-10 text-sm text-neutral-500">Loading store reports...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-neutral-900">Store Sales &amp; Order Reports</h1>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Daily Orders" value={report.dailyOrders} icon={ShoppingBag} />
        <StatCard label="Weekly Orders" value={report.weeklyOrders} icon={ShoppingBag} />
        <StatCard label="Delivered Orders" value={report.deliveredOrders} icon={CheckCircle2} accent="green" />
        <StatCard label="Cancelled Orders" value={report.cancelledOrders} icon={XCircle} />
        <StatCard label="Total Eligible Sales" value={formatINR(report.totalSalesPaise)} icon={IndianRupee} accent="green" />
        <StatCard label="Average Order Value" value={formatINR(report.averageOrderValuePaise)} icon={IndianRupee} />
      </div>

      <div className="bg-white border border-neutral-200 rounded-xl p-5">
        <h2 className="text-sm font-bold text-neutral-900 mb-3">Top-Selling Products</h2>
        {report.topProducts?.length === 0 ? (
          <p className="text-xs text-neutral-500">No completed sales yet.</p>
        ) : (
          <div className="divide-y divide-neutral-100 text-sm">
            {report.topProducts?.map((p) => (
              <div key={p._id} className="py-2.5 flex justify-between">
                <span className="font-medium">{p.name}</span>
                <span className="text-xs text-neutral-600">
                  {p.unitsSold} units • <strong>{formatINR(p.revenuePaise)}</strong>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

