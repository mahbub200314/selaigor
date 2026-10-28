"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getWishlistItems,
  isStorefrontUserAuthenticated,
  saveWishlistItems,
} from "@/lib/storefront";
import { getAssetUrl } from "@/lib/assetUrl";

export default function WishlistPage() {
  const router = useRouter();
  const [items, setItems] = useState([]);

  useEffect(() => {
    const syncWishlist = () => {
      if (!isStorefrontUserAuthenticated()) {
        setItems([]);
        router.replace(`/signup?next=${encodeURIComponent("/wishlist")}`);
        return;
      }
      setItems(getWishlistItems());
    };
    syncWishlist();
    window.addEventListener("auth:changed", syncWishlist);
    window.addEventListener("auth:logged-out", syncWishlist);
    window.addEventListener("storefront:changed", syncWishlist);
    return () => {
      window.removeEventListener("auth:changed", syncWishlist);
      window.removeEventListener("auth:logged-out", syncWishlist);
      window.removeEventListener("storefront:changed", syncWishlist);
    };
  }, [router]);

  function removeItem(key) {
    const updated = items.filter((item) => item.key !== key);
    setItems(updated);
    saveWishlistItems(updated);
  }

  return (
    <main className="mx-auto min-h-[65vh] max-w-6xl px-4 py-12 text-plum sm:px-6">
      <h1 className="font-serif text-4xl">Your Wishlist</h1>
      {items.length === 0 ? (
        <div className="mt-8 border border-plum/10 bg-white p-8 text-center">
          <p>Your wishlist is empty.</p>
          <Link className="mt-5 inline-block bg-burgundy px-6 py-3 font-bold text-cream" href="/shop">Explore products</Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <article className="border border-plum/10 bg-white p-3" key={item.key}>
              <Link className="relative block aspect-[3/4] bg-beige" href={`/products/${item.slug}`}>
                {item.image && <Image alt={item.title} className="object-cover" fill sizes="(max-width: 640px) 50vw, 25vw" src={getAssetUrl(item.image)} unoptimized />}
              </Link>
              <Link className="mt-3 block line-clamp-2 font-semibold" href={`/products/${item.slug}`}>{item.title}</Link>
              <p className="mt-1 text-sm font-bold text-burgundy">৳{Number(item.discount_price || item.price).toLocaleString("en-BD")}</p>
              <button className="mt-3 w-full border border-plum/20 px-3 py-2 text-sm font-bold" onClick={() => removeItem(item.key)} type="button">Remove</button>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
