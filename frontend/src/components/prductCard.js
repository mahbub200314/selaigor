
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  getWishlistIdentity,
  getWishlistItems,
  isStorefrontUserAuthenticated,
  toggleWishlistItem,
} from "@/lib/storefront";
import { getAssetUrl } from "@/lib/assetUrl";

function isWithinDays(dateValue, days = 5) {
  if (!dateValue) return false;
  const timestamp = new Date(dateValue).getTime();
  if (Number.isNaN(timestamp)) return false;
  return Date.now() - timestamp <= days * 24 * 60 * 60 * 1000;
}

export default function ProductCard({
  product,
  width = "100%",
  height = "auto",
  imageHeight = "300px",
  isFavorite,
  onToggleFavorite,
  className = "",
}) {
  const [localFavorite, setLocalFavorite] = useState(false);
  const [isRecent, setIsRecent] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsRecent(isWithinDays(product.createdAt || product.created_at, 5));

    const syncFavorite = () => {
      setLocalFavorite(
        getWishlistItems().some(
          (item) => item.key === getWishlistIdentity(product),
        ),
      );
    };
    syncFavorite();
    window.addEventListener("storefront:changed", syncFavorite);
    window.addEventListener("storage", syncFavorite);
    window.addEventListener("auth:changed", syncFavorite);
    window.addEventListener("auth:logged-out", syncFavorite);
    return () => {
      window.removeEventListener("storefront:changed", syncFavorite);
      window.removeEventListener("storage", syncFavorite);
      window.removeEventListener("auth:changed", syncFavorite);
      window.removeEventListener("auth:logged-out", syncFavorite);
    };
  }, [product]);

  const favorite =
    isFavorite !== undefined ? isFavorite : localFavorite;

  const toggleFavorite = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isStorefrontUserAuthenticated()) {
      router.push(`/signup?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (onToggleFavorite) {
      onToggleFavorite(product);
    } else {
      setLocalFavorite(toggleWishlistItem(product));
    }
  };

  const title = product.name || product.title || "Untitled product";
  const image = product.image || product.images?.[0];
  const price = Number(product.price);
  const isNew = product.isNew ?? product.is_new ?? isRecent;

  const discountPrice =
    product.discountPrice ?? product.discount_price ?? null;

  const hasDiscount =
    discountPrice !== null &&
    discountPrice !== "" &&
    Number(discountPrice) < price;

  return (
    <article
      className={`group relative bg-cream ${className}`}
      style={{ width, height }}
    >
      <Link
        href={product.slug ? `/products/${product.slug}` : "#"}
        className="block h-full"
        aria-label={`View ${title}`}
      >
        <div
          className="relative bg-beige/55"
          style={{ height: imageHeight, marginBottom: "100px" }}
        >
          <div className="absolute inset-0 overflow-hidden">
            {image && (
              <Image
                src={getAssetUrl(image)}
                alt={title}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            )}

            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-plum/20 to-transparent" />
          </div>

          {isNew && (
            <span className="absolute left-3 top-3 z-10 rounded-full bg-plum px-3 py-1.5 text-[0.65rem] font-bold tracking-[0.16em] text-cream shadow-sm sm:left-4 sm:top-4">
              NEW
            </span>
          )}

          <div className="absolute inset-x-0 top-full z-10 border-b border-plum/10 bg-cream py-4 transition-colors duration-300 group-hover:bg-white">
            <div className="flex items-end justify-between gap-2 sm:gap-3">
              <h3 className="min-w-0 flex-1 truncate text-base font-semibold leading-snug text-plum transition-colors group-hover:text-burgundy sm:text-lg">
                {title}
              </h3>

              <div className="flex shrink-0 items-baseline justify-end gap-1.5 text-right sm:gap-2">
                {hasDiscount && (
                  <span className="text-[0.65rem] text-plum/40 line-through sm:text-xs">
                    ৳{price.toLocaleString("en-BD")}
                  </span>
                )}
                <span className="text-sm font-bold text-burgundy sm:text-base">
                  ৳{Number(hasDiscount ? discountPrice : price).toLocaleString("en-BD")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Link>

      <button
        type="button"
        onClick={toggleFavorite}
        aria-label={
          favorite ? "Remove from favourites" : "Add to favourites"
        }
        aria-pressed={favorite}
        className={`absolute right-3 top-3 z-20 grid size-10 place-items-center rounded-full border border-white/70 bg-white/95 shadow-md backdrop-blur transition hover:scale-105 hover:cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy sm:right-4 sm:top-4 ${favorite ? "text-burgundy" : "text-plum hover:text-burgundy"}`}
      >
        <svg
          viewBox="0 0 24 24"
          fill={favorite ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.7"
          className={`h-5 w-5 transition-colors ${
            favorite ? "text-rose-600" : ""
          }`}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z"
          />
        </svg>
      </button>
    </article>
  );
}
