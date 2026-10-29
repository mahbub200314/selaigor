"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import api from "@/lib/axios";
import { getAssetUrl } from "@/lib/assetUrl";

const taka = (amount) => `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const statusLabel = {
  pending: "Wait for accept your order please",
  accepted: "Order accepted",
  rejected: "Payment/order not accepted",
};

export default function OrdersPage() {
  const router = useRouter();
  const [placedId, setPlacedId] = useState("");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshTick, setRefreshTick] = useState(0);

  useEffect(() => {
    setPlacedId(new URLSearchParams(window.location.search).get("placed") || "");
    const token = sessionStorage.getItem("authToken");
    if (!token) {
      router.replace("/login");
      return;
    }

    api.get("/orders/my", {
      headers: { Authorization: `Bearer ${token}` },
    }).then((response) => {
      setOrders(response.data.data);
    }).catch((loadError) => {
      if (loadError.response?.status === 401) {
        sessionStorage.removeItem("authToken");
        sessionStorage.removeItem("authUser");
        window.dispatchEvent(new Event("auth:logged-out"));
        window.dispatchEvent(new Event("auth:changed"));
        router.replace("/login");
        return;
      }
      setError(loadError.response?.data?.message || "Could not load your orders.");
    }).finally(() => setLoading(false));
    const refreshTimer = window.setInterval(
      () => setRefreshTick((tick) => tick + 1),
      15000,
    );
    return () => window.clearInterval(refreshTimer);
  }, [router, refreshTick]);

  if (loading) {
    return <main className="grid min-h-[60vh] place-items-center">Loading your orders…</main>;
  }

  return (
    <main className="mx-auto min-h-[65vh] max-w-5xl px-4 py-12 text-plum sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-4xl">My Orders</h1>
        <button className="border border-plum/20 px-4 py-2 text-sm font-bold" disabled={loading} onClick={() => setRefreshTick((tick) => tick + 1)} type="button">
          Refresh status
        </button>
      </div>
      {placedId && (
        <div className="mt-6 border border-amber-300 bg-amber-50 p-5">
          <h2 className="font-bold">Order #{placedId} submitted</h2>
          <p className="mt-1 text-sm">Wait for accept your order please. The admin will check your bKash payment and update the status here.</p>
        </div>
      )}
      {error && <p className="mt-6 bg-rose-50 p-4 text-burgundy">{error}</p>}
      {!error && orders.length === 0 && (
        <div className="mt-8 border border-plum/10 bg-white p-8 text-center">
          <p>You have not placed any orders yet.</p>
          <Link className="mt-5 inline-block bg-burgundy px-6 py-3 font-bold text-cream" href="/shop">Browse products</Link>
        </div>
      )}
      <div className="mt-6 space-y-5">
        {orders.map((order) => (
          <article className="border border-plum/10 bg-white p-5 sm:p-7" key={order.id}>
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-plum/10 pb-4">
              <div>
                <h2 className="text-lg font-bold">Order #{order.id}</h2>
                <p className="mt-1 text-xs text-plum/60">{new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <span className={`px-3 py-2 text-xs font-bold ${order.status === "accepted" ? "bg-green-100 text-green-800" : order.status === "rejected" ? "bg-rose-100 text-burgundy" : "bg-amber-100 text-amber-900"}`}>
                {statusLabel[order.status] || order.status}
              </span>
            </div>
            <div className="mt-4 divide-y divide-plum/10">
              {order.items.map((item) => (
                <div className="flex gap-3 py-3" key={item.id}>
                  <div className="relative size-16 shrink-0 bg-beige">
                    {item.image && <Image alt={item.title} className="object-cover" fill sizes="64px" src={getAssetUrl(item.image)} unoptimized />}
                  </div>
                  <div className="flex-1 text-sm">
                    <Link className="font-semibold hover:text-burgundy" href={`/products/${item.slug}`}>{item.title}</Link>
                    <p className="mt-1 text-xs text-plum/60">
                      Qty {item.quantity}
                      {item.color?.name ? ` · ${item.color.name}` : ""}
                      {item.measurementSelection?.selectionType === "custom" ? " · Custom measurement" : ` · Size ${item.measurementSelection?.standardSize || ""}`}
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
            <div className="mt-4 grid gap-2 border-t border-plum/10 pt-4 text-sm sm:grid-cols-2">
              <p><span className="text-plum/60">Contact:</span> {order.phone}</p>
              <p><span className="text-plum/60">bKash TxID:</span> {order.transactionId}</p>
              <p><span className="text-plum/60">Payment sent from:</span> {order.senderNumber || "Not recorded"}</p>
              <p className="sm:col-span-2"><span className="text-plum/60">Delivery:</span> {order.deliveryAddress}</p>
              <p><span className="text-plum/60">Delivery charge:</span> {taka(order.deliveryCharge)}</p>
              {order.adminNote && <p className="text-burgundy sm:col-span-2"><span className="text-plum/60">Admin note:</span> {order.adminNote}</p>}
            </div>
            <p className="mt-4 text-right text-lg font-bold">Total (including delivery): {taka(order.totalAmount)}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
