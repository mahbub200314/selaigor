"use client";

import { useEffect, useState } from "react";
import { FiArrowUpRight, FiX } from "react-icons/fi";
import Link from "next/link";
import ProductCard from "@/components/prductCard";

function ProductGrid({ products }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          className="min-w-0"
          imageHeight="clamp(300px, 32vw, 450px)"
          key={product.slug}
          product={product}
        />
      ))}
    </div>
  );
}

export default function NewArrivalsProducts({ products }) {
  const [isOpen, setIsOpen] = useState(false);
  const visibleProducts = products.slice(0, 8);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <>
      <ProductGrid products={visibleProducts} />

      {products.length > 8 && (
        <div className="mt-10 text-center">
          <Link
            className="inline-flex items-center gap-2 border border-plum bg-cream px-7 py-3 text-sm 
            font-semibold text-plum transition duration-300 hover:-translate-y-0.5 hover:bg-plum hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plum"
            href="/shop?collection=new-arrivals"
          >
            View all products
            <FiArrowUpRight aria-hidden="true" size={17} />
          </Link>
        </div>
      )}

      {false && isOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-plum/70 pt-[4.75rem] backdrop-blur-md lg:pt-[8.25rem]"
          onClick={() => setIsOpen(false)}
        >
          <section
            aria-labelledby="all-new-arrivals-title"
            aria-modal="true"
            className="flex h-[calc(100dvh-4.75rem)] w-full max-w-[94rem] flex-col overflow-hidden border border-cream/30 bg-cream shadow-[0_28px_90px_rgb(74_24_48_/_0.45)] lg:h-[calc(100dvh-4.25rem)]"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <header className="relative shrink-0 overflow-hidden bg-plum px-5 py-5 text-cream sm:px-8 sm:py-6">
              <div className="absolute -right-10 -top-16 size-44 rounded-full border border-rose-gold/30" />
              <div className="absolute -right-4 -top-10 size-28 rounded-full border border-cream/15" />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="mb-2 text-[0.65rem] font-bold tracking-[0.24em] text-rose-gold uppercase sm:text-xs">
                    The latest edit
                  </p>
                  <h2
                    className="font-serif text-2xl font-semibold tracking-tight sm:text-4xl"
                    id="all-new-arrivals-title"
                  >
                    All new arrivals
                  </h2>
                
                </div>
                <button
                  aria-label="Close all products"
                  className="grid size-10 shrink-0 place-items-center rounded-full border border-cream/30 bg-cream/10 text-cream transition hover:rotate-90 hover:border-rose-gold hover:bg-rose-gold hover:text-plum focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
                  onClick={() => setIsOpen(false)}
                  type="button"
                >
                  <FiX aria-hidden="true" size={21} />
                </button>
              </div>
            </header>

            <div className="new-arrivals-modal-scroll min-h-0 overflow-y-auto overscroll-contain bg-[linear-gradient(135deg,var(--sela-cream),var(--sela-beige))] p-4 sm:p-6 lg:p-8">
              <ProductGrid products={products} />
            </div>
          </section>
        </div>
      )}
    </>
  );
}
