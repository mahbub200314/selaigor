/**
 * StatusBadge Component
 * Displays a color-coded status badge for orders, users, and roles.
 */
export default function StatusBadge({ value }) {
  const statusColors = {
    accepted: "bg-emerald-100 text-emerald-700 border-emerald-200",
    rejected: "bg-rose-100 text-rose-700 border-rose-200",
    admin: "bg-violet-100 text-violet-700 border-violet-200",
    manager: "bg-blue-100 text-blue-700 border-blue-200",
    pending: "bg-amber-100 text-amber-800 border-amber-200",
  };

  const colorClass =
    statusColors[value] || "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize transition ${colorClass}`}
    >
      {value}
    </span>
  );
}
