import { useMemo, useState } from "react";
import {
  FiCheck,
  FiCreditCard,
  FiMapPin,
  FiPhone,
  FiUser,
  FiX,
  FiAlertCircle,
  FiSearch,
} from "react-icons/fi";
import Modal from "../common/Modal";
import StatusBadge from "../common/StatusBadge";
import { dateTime, taka } from "../../lib/format";
import { getApiAssetUrl } from "../../api/adminApi";

const measurementLabels = {
  age: "Age (বয়স)",
  armhole: "Armhole (হাতার গোল মাপ)",
  bust: "Bust (বুকের মাপ)",
  chest: "Chest (বুকের মাপ)",
  dress_length: "Dress length (পোশাকের দৈর্ঘ্য)",
  height: "Height (উচ্চতা)",
  hip: "Hip (নিতম্বের মাপ)",
  kameez_length: "Kameez length (কামিজের দৈর্ঘ্য)",
  pant_length: "Pant length (প্যান্টের দৈর্ঘ্য)",
  shoulder: "Shoulder (কাঁধের মাপ)",
  sleeve_length: "Sleeve length (হাতার দৈর্ঘ্য)",
  waist: "Waist (কোমরের মাপ)",
  weight: "Weight (ওজন)",
  wrist: "Wrist (কবজির মাপ)",
};

/**
 * OrderModal Component
 * Allows managers/admins to verify bKash TxID and accept or reject pending orders.
 */
function OrderModal({ order, onClose, onReview }) {
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleReview(status) {
    if (status === "rejected" && !note.trim()) {
      setError("A rejection note is required so the customer knows why.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await onReview(order.id, status, note.trim());
      onClose();
    } catch (err) {
      setError(err?.message || "Failed to update order status.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal title={`Review Order #${order.id}`} onClose={onClose}>
      <div className="space-y-6 text-sm">
        {/* Customer & Payment Info Card */}
        <div className="grid gap-3.5 rounded-2xl border border-slate-200/80 bg-slate-50 p-4 sm:grid-cols-2">
          <div className="flex items-center gap-2.5">
            <FiUser className="size-4 shrink-0 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Customer</p>
              <p className="font-bold text-slate-900">{order.customerName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <FiPhone className="size-4 shrink-0 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Customer Phone</p>
              <p className="font-semibold text-slate-900">{order.phone}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <FiCreditCard className="size-4 shrink-0 text-indigo-500" />
            <div>
              <p className="text-xs text-slate-500">Payment sent to</p>
              <p className="font-bold text-slate-900">{order.paymentNumber}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <FiCreditCard className="size-4 shrink-0 text-emerald-600" />
            <div>
              <p className="text-xs text-slate-500">bKash sender number</p>
              <p className="font-bold text-slate-900">{order.senderNumber || "Not recorded"}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="flex size-4 shrink-0 items-center justify-center font-mono font-bold text-indigo-600">
              #
            </span>
            <div>
              <p className="text-xs text-slate-500">Transaction ID (TxID)</p>
              <p className="font-mono text-sm font-black tracking-wide text-indigo-700">
                {order.transactionId}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 sm:col-span-2 border-t border-slate-200/60 pt-2.5">
            <FiMapPin className="mt-0.5 size-4 shrink-0 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Delivery Address</p>
              <p className="font-medium text-slate-800">{order.deliveryAddress}</p>
              <p className="mt-1 text-xs text-slate-500">Delivery charge: {taka(order.deliveryCharge)}</p>
            </div>
          </div>
        </div>

        {/* Order Items List */}
        <div>
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="font-bold text-slate-900">
              Purchased Items ({order.items?.length || 0})
            </h3>
            <span className="font-mono text-sm font-black text-indigo-600">
              Total: {taka(order.totalAmount)}
            </span>
          </div>

          <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 overflow-hidden">
            {order.items?.map((item) => (
              <div
                className="flex gap-3 bg-white p-3.5 text-sm"
                key={item.id}
              >
                <div className="relative size-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  {item.image && (
                    <img
                      alt={item.title}
                      className="size-full object-cover"
                      loading="lazy"
                      src={getApiAssetUrl(item.image)}
                    />
                  )}
                  {!item.image && (
                    <span className="grid size-full place-items-center text-[10px] text-slate-400">No image</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-slate-900">{item.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Product ID: <span className="font-mono font-semibold">{item.productId}</span>
                    {" · "}Quantity: <span className="font-semibold">{item.quantity}</span>
                    {item.color?.name && <span> · Color: {item.color.name}</span>}
                    {item.measurementSelection?.selectionType === "custom" ? (
                      <span className="ml-1 rounded-md bg-purple-50 px-1.5 py-0.5 font-semibold text-purple-700">
                        Custom measurements
                      </span>
                    ) : (
                      <span> · Size: {item.measurementSelection?.standardSize || "Standard"}</span>
                    )}
                  </p>
                  {item.measurementSelection?.selectionType === "custom" && (
                    <div className="mt-2 rounded-lg border border-purple-100 bg-purple-50/60 p-2.5">
                      <p className="text-xs font-bold text-purple-900">Customer measurements ({item.measurementSelection.unit || "in"})</p>
                      {Object.entries(item.measurementSelection.measurements || {}).length ? (
                        <dl className="mt-1.5 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
                          {Object.entries(item.measurementSelection.measurements || {}).map(([field, value]) => (
                            <div className="flex justify-between gap-2" key={field}>
                              <dt className="text-slate-600">{measurementLabels[field] || field.replaceAll("_", " ")}</dt>
                              <dd className="font-semibold text-slate-900">{String(value)}</dd>
                            </div>
                          ))}
                        </dl>
                      ) : (
                        <p className="mt-1 text-xs text-rose-700">No measurement values were saved.</p>
                      )}
                    </div>
                  )}
                  {item.measurementSelection?.referencePhotoUrl && (
                    <a
                      className="mt-2 inline-block text-xs font-semibold text-indigo-700 underline"
                      href={getApiAssetUrl(item.measurementSelection.referencePhotoUrl)}
                      rel="noreferrer"
                      target="_blank"
                    >
                      View measurement reference photo
                    </a>
                  )}
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono font-bold text-slate-900">
                    {taka(item.unitPrice * item.quantity)}
                  </p>
                  {item.quantity > 1 && (
                    <p className="text-[11px] text-slate-400">
                      {taka(item.unitPrice)} each
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Rejection / Note Input (Only for pending orders) */}
        {order.status === "pending" && (
          <div>
            <label htmlFor="rejectionNote" className="label">
              Rejection note{" "}
              <span className="font-normal text-slate-400">
                (required only if rejecting)
              </span>
            </label>
            <textarea
              id="rejectionNote"
              rows="2"
              value={note}
              disabled={submitting}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. bKash transaction ID not matched, wrong amount sent..."
            />
          </div>
        )}

        {/* Error Feedback */}
        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 border border-rose-200"
          >
            <FiAlertCircle className="size-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            className="btn-secondary"
            onClick={onClose}
            disabled={submitting}
          >
            Close
          </button>

          {order.status === "pending" && (
            <>
              <button
                type="button"
                className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700 transition disabled:opacity-50"
                onClick={() => handleReview("rejected")}
                disabled={submitting}
              >
                <FiX className="size-4" />
                <span>Reject Order</span>
              </button>

              <button
                type="button"
                className="btn-primary flex items-center gap-1.5"
                onClick={() => handleReview("accepted")}
                disabled={submitting}
              >
                <FiCheck className="size-4" />
                <span>Verify &amp; Accept</span>
              </button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}

/**
 * OrderTable Component
 * Reusable table displaying orders with optional review action.
 */
export function OrderTable({ orders, onSelect }) {
  if (!orders || orders.length === 0) {
    return (
      <div className="py-12 text-center">
        <p className="text-sm font-medium text-slate-400">No orders found.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] text-left text-sm">
        <thead className="border-y border-slate-200/80 bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          <tr>
            <th className="py-3 px-4">Order ID</th>
            <th className="px-4">Customer</th>
            <th className="px-4">bKash TxID</th>
            <th className="px-4">Total</th>
            <th className="px-4">Status</th>
            {onSelect && <th className="px-4 text-right">Action</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {orders.map((item) => (
            <tr
              key={item.id}
              className="hover:bg-slate-50/80 transition-colors"
            >
              <td className="py-3.5 px-4 font-bold text-slate-900">
                #{item.id}
                <p className="mt-0.5 text-xs font-normal text-slate-400">
                  {dateTime(item.createdAt)}
                </p>
              </td>

              <td className="px-4">
                <p className="font-semibold text-slate-900">{item.customerName}</p>
                <p className="text-xs text-slate-400">{item.phone}</p>
              </td>

              <td className="px-4">
                <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-md">
                  {item.transactionId}
                </span>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  sent from {item.senderNumber || "not recorded"}
                </p>
              </td>

              <td className="px-4 font-mono font-bold text-slate-900">
                {taka(item.totalAmount)}
              </td>

              <td className="px-4">
                <StatusBadge value={item.status} />
              </td>

              {onSelect && (
                <td className="px-4 text-right">
                  <button
                    type="button"
                    className="btn-secondary !py-1.5 !px-3 text-xs font-semibold"
                    onClick={() => onSelect(item)}
                  >
                    Review
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * OrdersPage Component
 * Full orders listing with filter tabs (All, Pending, Accepted, Rejected) and search.
 */
export default function OrdersPage({ orders, reviewOrder }) {
  const [selected, setSelected] = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredOrders = useMemo(() => {
    let result = orders;

    if (filterStatus !== "all") {
      result = result.filter((order) => order.status === filterStatus);
    }

    if (searchTerm.trim()) {
      const query = searchTerm.trim().toLowerCase();
      result = result.filter(
        (order) =>
          String(order.id).includes(query) ||
          order.customerName?.toLowerCase().includes(query) ||
          order.phone?.includes(query) ||
          order.transactionId?.toLowerCase().includes(query)
      );
    }

    return result;
  }, [orders, filterStatus, searchTerm]);

  return (
    <>
      <section className="rounded-2xl border border-slate-100 bg-white p-5 sm:p-6 shadow-xs">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              Orders &amp; Payments
            </h2>
            <p className="text-xs text-slate-500">
              Verify bKash transaction ID, then accept or reject pending orders.
            </p>
          </div>

          {/* Quick Filter Tabs */}
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1 text-xs font-bold text-slate-600">
            {["all", "pending", "accepted", "rejected"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterStatus(tab)}
                className={`rounded-lg px-3 py-1.5 capitalize transition ${
                  filterStatus === tab
                    ? "bg-white text-indigo-600 shadow-xs"
                    : "hover:text-slate-900"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Order ID, customer, phone, or TxID..."
            className="!mt-0 !pl-10 text-sm"
          />
        </div>

        <OrderTable orders={filteredOrders} onSelect={setSelected} />
      </section>

      {/* Order Review Modal */}
      {selected && (
        <OrderModal
          order={selected}
          onClose={() => setSelected(null)}
          onReview={reviewOrder}
        />
      )}
    </>
  );
}
