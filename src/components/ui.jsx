import { X, ChevronLeft, ChevronRight, PackageOpen } from 'lucide-react';
import { getStatusColor } from '../utils/format';

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(
        status
      )}`}
    >
      {String(status || '').replace(/_/g, ' ')}
    </span>
  );
}

const ACCENT_MAP = {
  green: 'bg-emerald-100 text-emerald-800',
  amber: 'bg-amber-100 text-amber-800',
  rose: 'bg-rose-100 text-rose-800',
  sky: 'bg-sky-100 text-sky-800',
};

export function StatCard({ title, label, value, subtitle, icon: Icon, accent = 'bg-amber-100 text-amber-800' }) {
  const heading = title || label;
  const accentClass = ACCENT_MAP[accent] || accent;
  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-5 flex items-start justify-between">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-neutral-500">{heading}</p>
        <p className="text-2xl font-bold text-neutral-900 mt-1">{value}</p>
        {subtitle && <p className="text-xs text-neutral-500 mt-1">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`p-2.5 rounded-lg ${accentClass}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}

export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl border border-neutral-200 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-lg">
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200">
          <h3 className="font-bold text-neutral-900 text-lg">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', description, action }) {
  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-10 text-center flex flex-col items-center">
      <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-500 mb-3">
        <PackageOpen className="w-6 h-6" />
      </div>
      <h3 className="font-semibold text-neutral-900">{title}</h3>
      {description && <p className="text-sm text-neutral-500 mt-1 max-w-md">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SkeletonGrid({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="bg-white border border-neutral-200 rounded-xl p-4 animate-pulse">
          <div className="h-32 bg-neutral-200 rounded-lg mb-3" />
          <div className="h-4 bg-neutral-200 rounded w-3/4 mb-2" />
          <div className="h-3 bg-neutral-200 rounded w-1/2 mb-4" />
          <div className="h-8 bg-neutral-200 rounded" />
        </div>
      ))}
    </div>
  );
}

export function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      <button
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-sm font-medium disabled:opacity-40 flex items-center gap-1"
      >
        <ChevronLeft className="w-4 h-4" /> Prev
      </button>
      <span className="text-sm text-neutral-600 px-2">
        Page {page} of {totalPages}
      </span>
      <button
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-sm font-medium disabled:opacity-40 flex items-center gap-1"
      >
        Next <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

