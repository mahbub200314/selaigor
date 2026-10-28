"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getCartItems,
  isStorefrontUserAuthenticated,
  saveCartItems,
} from "@/lib/storefront";
import { getAssetUrl } from "@/lib/assetUrl";

const taka = (amount) => `৳${Number(amount || 0).toLocaleString("en-BD")}`;

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState([]);

  useEffect(() => {
    const syncCart = () => {
      if (!isStorefrontUserAuthenticated()) {
        setItems([]);
        router.replace(`/signup?next=${encodeURIComponent("/cart")}`);
        return;
      }
      setItems(getCartItems());
    };
    syncCart();
    window.addEventListener("auth:changed", syncCart);
    window.addEventListener("auth:logged-out", syncCart);
    window.addEventListener("storefront:changed", syncCart);
    return () => {
      window.removeEventListener("auth:changed", syncCart);
      window.removeEventListener("auth:logged-out", syncCart);
      window.removeEventListener("storefront:changed", syncCart);
    };
  }, [router]);

  function updateItem(key, updates) {
    const next = items
      .map((item) => item.key === key ? { ...item, ...updates } : item)
      .filter((item) => item.quantity > 0);
    setItems(next);
    saveCartItems(next);
  }

  const total = items.reduce(
    (sum, item) => sum + Number(item.unitPrice) * Number(item.quantity),
    0,
  );

  return (
    <main className="mx-auto min-h-[65vh] max-w-5xl px-4 py-12 text-plum sm:px-6">
      <h1 className="font-serif text-4xl">Your Cart</h1>
      {items.length === 0 ? (
        <div className="mt-8 border border-plum/10 bg-white p-8 text-center">
          <p>Your cart is empty.</p>
          <Link className="mt-5 inline-block bg-burgundy px-6 py-3 font-bold text-cream" href="/shop">Continue shopping</Link>
        </div>
      ) : (
        <>
          <div className="mt-8 divide-y divide-plum/10 border-y border-plum/10">
            {items.map((item) => (
              <article className="grid gap-4 py-5 sm:grid-cols-[96px_1fr_auto] sm:items-center" key={item.key}>
                <Link className="relative aspect-square w-24 bg-beige" href={`/products/${item.productSlug}`}>
                  {item.image && <Image alt={item.productTitle} className="object-cover" fill sizes="96px" src={getAssetUrl(item.image)} unoptimized />}
                </Link>
                <div>
                  <Link className="font-semibold hover:text-burgundy" href={`/products/${item.productSlug}`}>{item.productTitle}</Link>
                  <p className="mt-1 text-sm text-plum/65">
                    {item.color?.name ? `Color: ${item.color.name} · ` : ""}
                    {item.selection?.selectionType === "custom" ? "Custom measurement" : `Size: ${item.selection?.standardSize || "Not selected"}`}
                  </p>
                  <button className="mt-2 text-xs font-bold text-burgundy underline" onClick={() => updateItem(item.key, { quantity: 0 })} type="button">Remove</button>
                </div>
                <div className="flex items-center justify-between gap-5 sm:flex-col sm:items-end">
                  <div className="flex items-center border border-plum/15">
                    <button aria-label="Decrease quantity" className="px-3 py-2" disabled={item.quantity <= 1} onClick={() => updateItem(item.key, { quantity: item.quantity - 1 })} type="button">−</button>
                    <span className="min-w-8 text-center">{item.quantity}</span>
                    <button aria-label="Increase quantity" className="px-3 py-2" disabled={item.stock && item.quantity >= item.stock} onClick={() => updateItem(item.key, { quantity: item.quantity + 1 })} type="button">+</button>
                  </div>
                  <b>{taka(Number(item.unitPrice) * Number(item.quantity))}</b>
                </div>
              </article>
            ))}
          </div>
          <div className="ml-auto mt-8 max-w-sm">
            <p className="flex justify-between text-lg font-bold"><span>Subtotal</span><span>{taka(total)}</span></p>
            <p className="mt-2 text-xs text-plum/60">Delivery charge will be confirmed by the store.</p>
            <Link className="mt-5 block bg-burgundy px-6 py-4 text-center font-bold text-cream" href="/checkout">Proceed to checkout</Link>
          </div>
        </>
      )}
    </main>
  );
}
