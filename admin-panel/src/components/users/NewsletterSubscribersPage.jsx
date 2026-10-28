import { useMemo, useState } from "react";
import { FiMail, FiSearch, FiTrash2 } from "react-icons/fi";

function formatSubscribedDate(value) {
  if (!value) return "Unknown";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Unknown"
    : date.toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
}

export default function NewsletterSubscribersPage({ subscribers, removeSubscriber }) {
  const [search, setSearch] = useState("");

  const filteredSubscribers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query
      ? subscribers.filter((subscriber) => subscriber.email.toLowerCase().includes(query))
      : subscribers;
  }, [subscribers, search]);

  const confirmRemoval = (subscriber) => {
    if (window.confirm(`Remove ${subscriber.email} from newsletter subscribers?`)) {
      removeSubscriber(subscriber.id);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-xs sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            Newsletter Subscribers
          </h2>
          <p className="text-xs text-slate-500">
            Subscribers receive one daily email when new arrivals or active flash sales are available.
          </p>
        </div>
        <span className="self-start rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          Active subscribers: {subscribers.length}
        </span>
      </div>

      <div className="relative mb-4">
        <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search subscriber email..."
          aria-label="Search newsletter subscribers"
          className="!mt-0 !pl-10 text-sm"
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-y border-slate-200/80 bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Email</th>
              <th className="px-4">Subscribed</th>
              <th className="px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredSubscribers.map((subscriber) => (
              <tr key={subscriber.id} className="transition-colors hover:bg-slate-50/80">
                <td className="px-4 py-3.5">
                  <span className="flex items-center gap-2 font-semibold text-slate-800">
                    <FiMail className="size-4 shrink-0 text-slate-400" />
                    {subscriber.email}
                  </span>
                </td>
                <td className="px-4 text-slate-600">
                  {formatSubscribedDate(subscriber.subscribedAt)}
                </td>
                <td className="px-4 text-right">
                  <button
                    type="button"
                    onClick={() => confirmRemoval(subscriber)}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                    aria-label={`Remove ${subscriber.email}`}
                  >
                    <FiTrash2 className="size-3.5" />
                    <span>Remove</span>
                  </button>
                </td>
              </tr>
            ))}
            {filteredSubscribers.length === 0 && (
              <tr>
                <td colSpan="3" className="py-12 text-center text-slate-400">
                  {subscribers.length === 0
                    ? "No newsletter subscribers yet."
                    : "No subscribers found matching your search."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
