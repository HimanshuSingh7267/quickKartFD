import { useEffect, useState } from 'react';
import { IndianRupee, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { formatDateTime, formatINR } from '../../utils/format';
import { EmptyState, StatCard, StatusBadge } from '../../components/ui';

export function DeliveryHistoryPage() {
  const [data, setData] = useState({ deliveries: [], totalEarningsPaise: 0, completedCount: 0 });

  useEffect(() => {
    api.get('/delivery/history').then((res) => setData(res.data.data));
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <StatCard
          label="Total Earnings"
          value={formatINR(data.totalEarningsPaise)}
          icon={IndianRupee}
          accent="green"
        />
        <StatCard label="Completed Deliveries" value={data.completedCount} icon={CheckCircle2} />
      </div>

      {data.deliveries.length === 0 ? (
        <EmptyState title="No completed deliveries yet" description="Completed tasks and earnings will appear here." />
      ) : (
        <div className="bg-white border border-neutral-200 rounded-xl divide-y divide-neutral-100">
          {data.deliveries.map((d) => (
            <div key={d._id} className="p-4 flex items-center justify-between text-sm">
              <div>
                <p className="font-bold">{d.orderId?.orderNumber}</p>
                <p className="text-xs text-neutral-500">
                  {d.storeId?.name} • {formatDateTime(d.deliveredAt || d.updatedAt)}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-semibold text-emerald-700">+{formatINR(d.partnerEarningPaise)}</span>
                <StatusBadge status={d.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
