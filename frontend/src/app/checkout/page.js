"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import api from "@/lib/axios";
import { getCartItems, saveCartItems } from "@/lib/storefront";
import { getAssetUrl } from "@/lib/assetUrl";

const taka = (amount) => `৳${Number(amount || 0).toLocaleString("en-BD")}`;

export default function CheckoutPage() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [hasBuyNowDraft, setHasBuyNowDraft] = useState(false);
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [deliveryAreas, setDeliveryAreas] = useState([]);
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [locality, setLocality] = useState("");
  const [phone, setPhone] = useState("");
  const [senderNumber, setSenderNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let draftItems = [];
    try {
      draftItems = JSON.parse(sessionStorage.getItem("selaigor:checkout-draft") || "[]");
    } catch (draftError) {
      console.error("Unable to read checkout draft:", draftError);
    }
    const hasDraft = Array.isArray(draftItems) && draftItems.length > 0;
    setHasBuyNowDraft(hasDraft);
    setItems(hasDraft ? draftItems : getCartItems());

    const token = sessionStorage.getItem("authToken");
    if (!token) {
      router.replace(`/signup?next=${encodeURIComponent("/checkout")}`);
      return;
    }

    try {
      const user = JSON.parse(sessionStorage.getItem("authUser") || "{}");
      setPhone(user.phone || "");
    } catch (userError) {
      console.error("Unable to read saved account details:", userError);
    }

    Promise.all([
      api.get("/orders/payment-instructions"),
      api.get("/delivery-areas"),
    ])
      .then(([paymentResponse, areasResponse]) => {
        setPaymentInfo(paymentResponse.data.data);
        setDeliveryAreas(areasResponse.data.data || []);
      })
      .catch((loadError) => {
        setError(loadError.response?.data?.message || "Checkout and delivery information could not be loaded.");
      })
      .finally(() => setLoading(false));
  }, [router]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.unitPrice) * Number(item.quantity), 0),
    [items],
  );
  const divisions = useMemo(
    () => [...new Set(deliveryAreas.map((area) => area.division))].sort(),
    [deliveryAreas],
  );
  const districts = useMemo(
    () => deliveryAreas.filter((area) => area.division === division),
    [deliveryAreas, division],
  );
  const selectedArea = districts.find((area) => area.district === district && area.isAvailable);
  const deliveryCharge = selectedArea?.deliveryCharge;
  const total = subtotal + (deliveryCharge ?? 0);

  async function submitOrder(event) {
    event.preventDefault();
    if (submitting) return;
    setError("");
    const token = sessionStorage.getItem("authToken");
    if (!token) {
      router.replace("/login");
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post(
        "/orders",
        {
          phone,
          delivery: {
            division,
            district,
            locality,
            expectedDeliveryCharge: deliveryCharge,
          },
          senderNumber: senderNumber.trim(),
          transactionId: transactionId.trim().toUpperCase(),
          items: items.map((item) => ({
            productId: item.productId,
            quantity: Number(item.quantity),
            color: item.color || null,
            selection: item.selection,
          })),
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (hasBuyNowDraft) {
        sessionStorage.removeItem("selaigor:checkout-draft");
      } else {
        saveCartItems([]);
      }
      router.push(`/orders?placed=${response.data.data.id}`);
    } catch (orderError) {
      if (orderError.response?.status === 401) {
        sessionStorage.removeItem("authToken");
        sessionStorage.removeItem("authUser");
        window.dispatchEvent(new Event("auth:logged-out"));
        window.dispatchEvent(new Event("auth:changed"));
        router.replace("/login");
        return;
      }
      setError(
        orderError.response?.data?.message ||
          "Order submit করা যায়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <main className="grid min-h-[60vh] place-items-center">Loading checkout…</main>;
  }

  if (!items.length) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-xl px-4 py-16 text-center">
        <h1 className="font-serif text-3xl">Your cart is empty</h1>
        <Link className="mt-5 inline-block bg-burgundy px-6 py-3 font-bold text-cream" href="/shop">Continue shopping</Link>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-12 text-plum sm:px-6">
      <h1 className="font-serif text-4xl">Checkout</h1>
      <p className="mt-2 text-sm text-plum/65">Contact, delivery address and bKash payment details are required to place your order.</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <form className="space-y-7" onSubmit={submitOrder}>
          <section className="border border-plum/10 bg-white p-5 sm:p-7">
            <h2 className="font-serif text-2xl">Contact & delivery</h2>
            <label className="mt-5 block text-sm font-semibold">
              Contact number *
              <input
                autoComplete="tel"
                className="mt-2 w-full border border-plum/20 px-3 py-3 font-normal outline-none focus:border-burgundy"
                maxLength={20}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="01XXXXXXXXX"
                required
                value={phone}
              />
            </label>
            <label className="mt-4 block text-sm font-semibold">
              Division *
              <select
                autoComplete="address-level1"
                className="mt-2 w-full border border-plum/20 bg-white px-3 py-3 font-normal outline-none focus:border-burgundy"
                onChange={(event) => {
                  setDivision(event.target.value);
                  setDistrict("");
                }}
                required
                value={division}
              >
                <option value="">Select division</option>
                {divisions.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="mt-4 block text-sm font-semibold">
              District *
              <select
                autoComplete="address-level2"
                className="mt-2 w-full border border-plum/20 bg-white px-3 py-3 font-normal outline-none focus:border-burgundy disabled:bg-slate-100"
                disabled={!division}
                onChange={(event) => setDistrict(event.target.value)}
                required
                value={district}
              >
                <option value="">Select district</option>
                {districts.map((area) => (
                  <option disabled={!area.isAvailable} key={area.id} value={area.district}>
                    {area.district}{area.isAvailable ? "" : " — delivery unavailable"}
                  </option>
                ))}
              </select>
              {district && !selectedArea && (
                <span className="mt-1 block text-xs font-normal text-burgundy">Delivery is not available in this district.</span>
              )}
            </label>
            <label className="mt-4 block text-sm font-semibold">
              Road / village / bazar and detailed address *
              <textarea
                autoComplete="street-address"
                className="mt-2 min-h-28 w-full border border-plum/20 px-3 py-3 font-normal outline-none focus:border-burgundy"
                maxLength={1000}
                minLength={5}
                onChange={(event) => setLocality(event.target.value)}
                placeholder="House, road, village, bazar or area"
                required
                value={locality}
              />
            </label>
          </section>

          <section className="border border-plum/10 bg-white p-5 sm:p-7">
            <h2 className="font-serif text-2xl">Manual bKash payment</h2>
            {paymentInfo ? (
              <div className="mt-4 space-y-2 bg-beige/70 p-4 text-sm">
                <p>1. Open bKash and choose <b>{paymentInfo.paymentType}</b>.</p>
                <p>2. Send <b>{taka(total)}</b> (products {taka(subtotal)} + delivery {taka(deliveryCharge ?? 0)}) to this {paymentInfo.accountType} number:</p>
                <p className="text-xl font-bold tracking-wide text-burgundy">{paymentInfo.number}</p>
                <p>3. Enter your bKash Transaction ID below. Admin will verify the payment before accepting the order.</p>
              </div>
            ) : (
              <p className="mt-4 text-sm text-burgundy">Payment instructions are unavailable right now. Please try again later.</p>
            )}
            <label className="mt-5 block text-sm font-semibold">
              bKash number you sent the payment from *
              <input
                autoComplete="tel"
                className="mt-2 w-full border border-plum/20 px-3 py-3 font-normal outline-none focus:border-burgundy"
                inputMode="tel"
                maxLength={20}
                onChange={(event) => setSenderNumber(event.target.value)}
                pattern="(?:\+?88)?01[3-9][0-9]{8}"
                placeholder="01XXXXXXXXX"
                required
                value={senderNumber}
              />
            </label>
            <label className="mt-4 block text-sm font-semibold">
              bKash Transaction ID *
              <input
                autoComplete="off"
                className="mt-2 w-full border border-plum/20 px-3 py-3 font-normal uppercase outline-none focus:border-burgundy"
                maxLength={30}
                minLength={6}
                onChange={(event) => setTransactionId(event.target.value.replace(/\s/g, "").toUpperCase())}
                pattern="[A-Za-z0-9]{6,30}"
                placeholder="e.g. 8A1B2C3D"
                required
                value={transactionId}
              />
            </label>
            <p className="mt-2 text-xs text-plum/60">Order remains pending until an admin checks your Transaction ID and confirms the payment.</p>
          </section>

          {error && <p className="border border-rose-200 bg-rose-50 p-3 text-sm text-burgundy" role="alert">{error}</p>}
          <button
            className="w-full bg-burgundy px-5 py-4 font-bold text-cream disabled:cursor-wait disabled:opacity-60"
            disabled={submitting || !paymentInfo || !selectedArea || locality.trim().length < 5}
            type="submit"
          >
            {submitting ? "Submitting order…" : `Pay ${taka(total)} & place order`}
          </button>
        </form>

        <aside className="h-fit border border-plum/10 bg-white p-5">
          <h2 className="font-serif text-2xl">Order summary</h2>
          <div className="mt-4 divide-y divide-plum/10">
            {items.map((item) => (
              <div className="flex gap-3 py-3" key={item.key}>
                <div className="relative size-16 shrink-0 bg-beige">
                  {item.image && <Image alt={item.productTitle} className="object-cover" fill sizes="64px" src={getAssetUrl(item.image)} unoptimized />}
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="line-clamp-2 font-semibold">{item.productTitle}</p>
                  <p className="mt-1 text-xs text-plum/60">
                    Qty {item.quantity} · {item.selection?.selectionType === "custom" ? "Custom size" : item.selection?.standardSize}
                  </p>
                </div>
                <b className="text-sm">{taka(item.unitPrice * item.quantity)}</b>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 border-t border-plum/10 pt-4 text-sm">
            <p className="flex justify-between"><span>Subtotal</span><span>{taka(subtotal)}</span></p>
            <p className="flex justify-between"><span>Delivery charge</span><span>{selectedArea ? taka(deliveryCharge) : "Select district"}</span></p>
            <p className="flex justify-between border-t border-plum/10 pt-3 text-base font-bold"><span>Total</span><span>{taka(total)}</span></p>
          </div>
          <p className="mt-2 text-xs text-plum/55">Delivery charge depends on your selected district. Product pricing, delivery charge, and stock are verified by the server when you submit.</p>
        </aside>
      </div>
    </main>
  );
}
