import { useMemo } from "react";
import {
  FiCheckCircle,
  FiClock,
  FiPackage,
  FiTrendingUp,
  FiArrowRight,
} from "react-icons/fi";
import { taka } from "../../lib/format";
import { OrderTable } from "../orders/OrdersPage";

/**
 * DashboardPage Component
 * Provides an executive overview of orders, revenue, inventory and recent verification queue.
 */
export default function DashboardPage({ orders, products, openOrders }) {
  const stats = useMemo(() => {
    const pending = orders.filter((item) => item.status === "pending").length;
    const accepted = orders.filter((item) => item.status === "accepted").length;
    const revenue = orders
      .filter((item) => item.status === "accepted")
      .reduce((sum, item) => sum + Number(item.totalAmount || 0), 0);
    const stock = products.reduce(
      (sum, item) => sum + Number(item.stock || 0),
      0
    );

    return { pending, accepted, revenue, stock };
  }, [orders, products]);

  const cards = [
    {
      label: "Pending payments",
      value: stats.pending,
      icon: FiClock,
      iconBg: "bg-amber-50 text-amber-600",
      description: "Needs bKash verification",
    },
    {
      label: "Accepted orders",
      value: stats.accepted,
      icon: FiCheckCircle,
      iconBg: "bg-emerald-50 text-emerald-600",
      description: "Successfully confirmed",
    },
    {
      label: "Accepted revenue",
      value: taka(stats.revenue),
      icon: FiTrendingUp,
      iconBg: "bg-indigo-50 text-indigo-600",
      description: "From verified transactions",
    },
    {
      label: "Total catalog stock",
      value: stats.stock,
      icon: FiPackage,
      iconBg: "bg-violet-50 text-violet-600",
      description: "Items available in inventory",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Metric Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.label}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs transition hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {card.label}
                </p>
                <div
                  className={`flex size-9 items-center justify-center rounded-xl ${card.iconBg}`}
                >
                  <Icon className="size-4.5" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{card.description}</p>
            </article>
          );
        })}
      </div>

      {/* Latest Orders Section */}
      <section className="rounded-2xl border border-slate-100 bg-white p-5 sm:p-6 shadow-xs">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Latest orders
            </h2>
            <p className="text-xs text-slate-500">
              Recent payment verification queue
            </p>
          </div>
          <button
            type="button"
            onClick={openOrders}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600 hover:text-indigo-700"
          >
            <span>All orders</span>
            <FiArrowRight className="size-4" />
          </button>
        </div>

        <OrderTable orders={orders.slice(0, 6)} />
      </section>
    </div>
  );
}
