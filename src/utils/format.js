export function formatINR(paise = 0) {
  const rupees = Number(paise || 0) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: rupees % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getStatusColor(status) {
  const map = {
    PLACED: 'bg-amber-100 text-amber-800 border-amber-200',
    CONFIRMED: 'bg-sky-100 text-sky-800 border-sky-200',
    PREPARING: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    PACKED: 'bg-purple-100 text-purple-800 border-purple-200',
    ASSIGNED: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    PICKED_UP: 'bg-blue-100 text-blue-800 border-blue-200',
    OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-800 border-orange-200',
    DELIVERED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    CANCELLED: 'bg-rose-100 text-rose-800 border-rose-200',
    PAID: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    PENDING: 'bg-amber-100 text-amber-800 border-amber-200',
    FAILED: 'bg-rose-100 text-rose-800 border-rose-200',
    REFUNDED: 'bg-neutral-200 text-neutral-800 border-neutral-300',
  };
  return map[status] || 'bg-neutral-100 text-neutral-700 border-neutral-200';
}
