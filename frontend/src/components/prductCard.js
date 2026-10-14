
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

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

  const favorite =
    isFavorite !== undefined ? isFavorite : localFavorite;

  const toggleFavorite = (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (onToggleFavorite) {
      onToggleFavorite(product);
    } else {
      setLocalFavorite((prev) => !prev);
    }
  };

  const title = product.name || product.title;
  const image = product.image;
  const price = Number(product.price);
  const isNew = product.isNew ?? product.is_new ?? false;

  const discountPrice =
    product.discountPrice ?? product.discount_price ?? null;

  const hasDiscount =
    discountPrice !== null &&
    discountPrice !== "" &&
    Number(discountPrice) < price;

  return (
    <article
      className={`group relative overflow-hidden  bg-stone-100  transition-shadow duration-300 hover:shadow-xl ${className}`}
      style={{ width, height }}
    >
      <Link
        href={product.slug ? `/products/${product.slug}` : "#"}
        className="block h-full"
        aria-label={`View ${title}`}
      >
        <div
          className="relative overflow-hidden"
          style={{ height: imageHeight }}
        >
          {image && (
            <Image
              src={image}
              alt={title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/10" />

          {isNew && (
            <span className="absolute left-3 top-3 z-10 rounded-full bg-white px-3 py-1.5 text-[0.65rem] font-bold tracking-[0.16em] text-plum shadow-sm sm:left-4 sm:top-4">
              NEW
            </span>
          )}

          <div className="absolute inset-x-2 bottom-2 z-10 bg-white/95 p-2  backdrop-blur-sm sm:inset-x-3 sm:bottom-3 p-2">
            <div className="flex items-end justify-between gap-2 sm:gap-3">
              <h3 className="min-w-0 flex-1 line-clamp-2 text-sm font-semibold leading-snug text-stone-800 transition-colors group-hover:text-rose-700 sm:text-base">
                {title}
              </h3>

              <div className="flex shrink-0 items-baseline justify-end gap-1.5 text-right sm:gap-2">
                {hasDiscount && (
                  <span className="text-[0.65rem] text-stone-400 line-through sm:text-xs">
                    ৳{price.toLocaleString("en-BD")}
                  </span>
                )}
                <span className="text-sm font-bold text-plum sm:text-base">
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
        className="absolute right-3 top-3 z-20 grid size-10 place-items-center rounded-full bg-white/95 text-stone-700 shadow-md backdrop-blur transition hover:scale-105 hover:cursor-pointer hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-4 sm:top-4"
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
