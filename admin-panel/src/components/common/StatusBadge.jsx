export default function StatusBadge({ value }) {
  const color = value === "accepted" ? "bg-emerald-100 text-emerald-700" : value === "rejected" ? "bg-rose-100 text-rose-700" : value === "admin" ? "bg-violet-100 text-violet-700" : "bg-amber-100 text-amber-800";
  return <span className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${color}`}>{value}</span>;
}
