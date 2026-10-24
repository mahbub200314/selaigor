import { useMemo } from "react";
import { taka } from "../../lib/format";
import { OrderTable } from "../orders/OrdersPage";

export default function DashboardPage({ orders, products, openOrders }) {
  const stats = useMemo(() => ({ pending: orders.filter((item) => item.status === "pending").length, accepted: orders.filter((item) => item.status === "accepted").length, revenue: orders.filter((item) => item.status === "accepted").reduce((sum, item) => sum + Number(item.totalAmount || 0), 0), stock: products.reduce((sum, item) => sum + Number(item.stock || 0), 0) }), [orders, products]);
  const cards = [["Pending payments", stats.pending], ["Accepted orders", stats.accepted], ["Accepted revenue", taka(stats.revenue)], ["Total stock", stats.stock]];
  return <><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label, value]) => <article className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100" key={label}><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-black text-slate-900">{value}</p></article>)}</div><section className="mt-7 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-100"><div className="mb-4 flex justify-between"><div><h2 className="font-bold">Latest orders</h2><p className="text-sm text-slate-500">Payment verification queue</p></div><button onClick={openOrders} className="font-bold text-indigo-600">All orders →</button></div><OrderTable orders={orders.slice(0, 6)} /></section></>;
}
