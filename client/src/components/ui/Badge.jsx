const VARIANT_MAP = {
  // Project Status
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'On Hold': 'bg-amber-50 text-amber-700 border-amber-200',
  Completed: 'bg-indigo-50 text-indigo-700 border-indigo-200',

  // Task Status
  'To Do': 'bg-slate-100 text-slate-700 border-slate-200',
  'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
  'In Review': 'bg-purple-50 text-purple-700 border-purple-200',

  // Priority
  Low: 'bg-slate-100 text-slate-600 border-slate-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  High: 'bg-rose-50 text-rose-700 border-rose-200',

  // Default
  default: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function Badge({ children, variant, className = '' }) {
  const style = VARIANT_MAP[variant || children] || VARIANT_MAP.default;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style} ${className}`}
    >
      {children}
    </span>
  );
}
