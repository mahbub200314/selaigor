"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import api from "@/lib/axios";

const taka = (amount) => `৳${Number(amount || 0).toLocaleString("en-BD")}`;

export default function AdminProfile() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadOrders = useCallback(async () => {
    const token = sessionStorage.getItem("authToken");
    if (!token) {
      setError("Please sign in with an admin account to review orders.");
      setLoading(false);
      return;
    }
    try {
      const response = await api.get("/orders/admin", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(response.data.data);
      setError("");
    } catch (loadError) {
      setError(
        loadError.response?.status === 403
          ? "This account is not authorized to review orders. Sign in with an admin or manager account."
          : loadError.response?.data?.message || "Could not load orders.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  async function reviewOrder(order, status) {
    let note;
    if (status === "accepted") {
      if (!window.confirm(`Confirm you verified bKash TxID ${order.transactionId} and received ${taka(order.totalAmount)}?`)) return;
    } else {
      note = window.prompt("Why is this order/payment being rejected?");
      if (!note?.trim()) return;
    }

    setWorkingId(order.id);
    setError("");
    setNotice("");
    try {
      const token = sessionStorage.getItem("authToken");
      await api.patch(
        `/orders/admin/${order.id}`,
        { status, note },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setNotice(`Order #${order.id} ${status}.`);
      await loadOrders();
    } catch (reviewError) {
      setError(reviewError.response?.data?.message || "Order could not be updated.");
    } finally {
      setWorkingId(null);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-12 text-plum sm:px-6">
      <h1 className="font-serif text-4xl">Order Reviews</h1>
      <p className="mt-2 text-sm text-plum/65">Check each bKash payment in your account before accepting an order.</p>
      {error && <p className="mt-5 border border-rose-200 bg-rose-50 p-4 text-sm text-burgundy" role="alert">{error}</p>}
      {notice && <p className="mt-5 border border-green-200 bg-green-50 p-4 text-sm text-green-800">{notice}</p>}
      {loading ? (
        <p className="mt-8">Loading orders…</p>
      ) : orders.length === 0 && !error ? (
        <p className="mt-8 border border-plum/10 bg-white p-6">No orders have been placed yet.</p>
      ) : (
        <div className="mt-7 space-y-5">
          {orders.map((order) => (
            <article className="border border-plum/10 bg-white p-5 sm:p-7" key={order.id}>
              <div className="flex flex-wrap justify-between gap-3 border-b border-plum/10 pb-4">
                <div>
                  <h2 className="text-xl font-bold">Order #{order.id} · {order.customerName}</h2>
                  <p className="mt-1 text-xs text-plum/60">{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <span className={`h-fit px-3 py-2 text-xs font-bold uppercase ${order.status === "pending" ? "bg-amber-100 text-amber-900" : order.status === "accepted" ? "bg-green-100 text-green-800" : "bg-rose-100 text-burgundy"}`}>{order.status}</span>
              </div>

              <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                <p><b>Contact:</b> {order.phone}</p>
                <p><b>Payment sent to:</b> bKash {order.paymentNumber}</p>
                <p><b>Sender number:</b> {order.senderNumber || "Not recorded"}</p>
                <p><b>Transaction ID:</b> <span className="font-mono font-bold">{order.transactionId}</span></p>
                <p><b>Amount to verify:</b> {taka(order.totalAmount)}</p>
                <p className="sm:col-span-2"><b>Delivery address:</b> {order.deliveryAddress}</p>
              </div>

              <div className="mt-4 divide-y divide-plum/10 border-y border-plum/10">
                {order.items.map((item) => (
                  <div className="flex gap-3 py-3" key={item.id}>
                    <div className="relative size-14 shrink-0 bg-beige">
                      {item.image && <Image alt={item.title} className="object-cover" fill sizes="56px" src={item.image} />}
                    </div>
                    <div className="flex-1 text-sm">
                      <p className="font-semibold">{item.title}</p>
                      <p className="mt-1 text-xs text-plum/60">
                        Qty {item.quantity}
                        {item.color?.name ? ` · ${item.color.name}` : ""}
                        {item.measurementSelection?.selectionType === "custom" ? " · Custom measurements" : ` · Size ${item.measurementSelection?.standardSize || ""}`}
                      </p>
                      {item.measurementSelection?.selectionType === "custom" && (
                        <p className="mt-1 text-xs text-plum/60">
                          {Object.entries(item.measurementSelection.measurements || {})
                            .map(([field, value]) => `${field}: ${value} ${item.measurementSelection.unit || "in"}`)
                            .join(" · ")}
                        </p>
                      )}
                      {item.measurementSelection?.referencePhotoUrl && (
                        <a className="mt-1 inline-block text-xs font-semibold text-burgundy underline" href={item.measurementSelection.referencePhotoUrl} rel="noreferrer" target="_blank">
                          View reference photo
                        </a>
                      )}
                    </div>
                    <b className="text-sm">{taka(item.unitPrice * item.quantity)}</b>
                  </div>
                ))}
              </div>
              {order.adminNote && <p className="mt-3 text-sm text-burgundy">Review note: {order.adminNote}</p>}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-lg font-bold">Total: {taka(order.totalAmount)}</p>
                {order.status === "pending" && (
                  <div className="flex gap-2">
                    <button className="bg-burgundy px-4 py-2 text-sm font-bold text-cream disabled:opacity-50" disabled={workingId === order.id} onClick={() => reviewOrder(order, "accepted")} type="button">
                      {workingId === order.id ? "Saving…" : "Accept after verifying"}
                    </button>
                    <button className="border border-burgundy px-4 py-2 text-sm font-bold text-burgundy disabled:opacity-50" disabled={workingId === order.id} onClick={() => reviewOrder(order, "rejected")} type="button">Reject</button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
