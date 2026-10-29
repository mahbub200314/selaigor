import { useEffect, useMemo, useState } from "react";
import { FiMapPin, FiSave } from "react-icons/fi";
import { request } from "../../api/adminApi";
import { taka } from "../../lib/format";

export default function DeliveryAreasPage({ session }) {
  const [areas, setAreas] = useState([]);
  const [division, setDivision] = useState("all");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    request(session.token, "/delivery-areas/admin")
      .then((response) => {
        if (active) setAreas(response.data || []);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Could not load delivery areas.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [session.token]);

  const divisions = useMemo(
    () => [...new Set(areas.map((area) => area.division))].sort(),
    [areas],
  );
  const visibleAreas = areas.filter((area) => division === "all" || area.division === division);

  function updateArea(id, changes) {
    setAreas((current) => current.map((area) => (
      area.id === id ? { ...area, ...changes } : area
    )));
  }

  async function saveArea(area) {
    const deliveryCharge = area.deliveryCharge === "" || area.deliveryCharge === null
      ? null
      : Number(area.deliveryCharge);
    if (deliveryCharge !== null && (!Number.isFinite(deliveryCharge) || deliveryCharge < 0)) {
      setError("Enter a valid zero-or-higher delivery charge.");
      return;
    }
    if (area.isAvailable && deliveryCharge === null) {
      setError("Set a delivery charge before making this district available.");
      return;
    }

    setSavingId(area.id);
    setError("");
    setNotice("");
    try {
      await request(session.token, `/delivery-areas/${area.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          deliveryCharge,
          isAvailable: area.isAvailable,
        }),
      });
      updateArea(area.id, { deliveryCharge, isAvailable: Boolean(area.isAvailable) });
      setNotice(`${area.district}, ${area.division} saved.`);
    } catch (saveError) {
      setError(saveError.message || "Could not save this delivery area.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600">
            <FiMapPin /> Shipping configuration
          </p>
          <h2 className="mt-1 text-2xl font-black text-slate-900">Delivery charges by district</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Set a fee for each district and switch off places you cannot deliver to. Customers will choose their division and district at checkout.
          </p>
        </div>
        <label className="w-full text-xs font-bold uppercase tracking-wide text-slate-600 sm:w-56">
          Filter division
          <select
            className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium normal-case"
            onChange={(event) => setDivision(event.target.value)}
            value={division}
          >
            <option value="all">All divisions</option>
            {divisions.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      </header>

      {error && <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700" role="alert">{error}</p>}
      {notice && <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800" role="status">{notice}</p>}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="p-8 text-center text-sm text-slate-500">Loading delivery areas…</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Division</th>
                  <th className="px-4 py-3">District</th>
                  <th className="px-4 py-3">Delivery charge</th>
                  <th className="px-4 py-3">Deliver here</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleAreas.map((area) => (
                  <tr key={area.id}>
                    <td className="px-4 py-3 font-medium text-slate-600">{area.division}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">{area.district}</td>
                    <td className="px-4 py-3">
                      <div className="flex w-36 items-center border border-slate-200 bg-white">
                        <span className="border-r border-slate-200 px-2.5 py-2 text-slate-500">৳</span>
                        <input
                          aria-label={`${area.district} delivery charge`}
                          className="min-w-0 flex-1 px-2.5 py-2 outline-none"
                          min="0"
                          onChange={(event) => updateArea(area.id, { deliveryCharge: event.target.value })}
                          placeholder="Not set"
                          step="1"
                          type="number"
                          value={area.deliveryCharge ?? ""}
                        />
                      </div>
                      {area.isAvailable && area.deliveryCharge !== null && (
                        <span className="mt-1 block text-[11px] text-slate-400">{taka(area.deliveryCharge)}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                        <input
                          checked={Boolean(area.isAvailable)}
                          className="size-4 accent-indigo-600"
                          onChange={(event) => updateArea(area.id, { isAvailable: event.target.checked })}
                          type="checkbox"
                        />
                        Available
                      </label>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                        disabled={savingId === area.id}
                        onClick={() => saveArea(area)}
                        type="button"
                      >
                        <FiSave /> {savingId === area.id ? "Saving…" : "Save"}
                      </button>
                    </td>
                  </tr>
                ))}
                {!visibleAreas.length && (
                  <tr><td className="px-4 py-8 text-center text-slate-500" colSpan="5">No districts configured yet. Run the latest backend migrations.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
