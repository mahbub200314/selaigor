"use client";

export default function BrandLoader({ text = "Loading Selaigor collection…" }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center select-none">
      {/* Brand Monogram / Logo with Breathing Glow */}
      <div className="relative mb-5 flex size-20 items-center justify-center rounded-full bg-cream shadow-lg ring-4 ring-rose-gold/25">
        <img
          src="/selaigor.png"
          alt="Selaigor"
          className="size-14 object-contain animate-pulse"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-burgundy/10 to-rose-gold/20 animate-ping opacity-35" />
      </div>

      {/* Brand Title */}
      <h2 className="font-serif text-2xl font-bold tracking-[0.2em] text-burgundy sm:text-3xl">
        SELAIGOR
      </h2>
      <p className="mt-1 text-xs font-semibold tracking-[0.25em] text-rose-gold uppercase">
        Women & Kids Collection
      </p>

      {/* Elegant Progress Indicator */}
      <div className="relative mt-6 h-1 w-44 overflow-hidden rounded-full bg-beige">
        <div className="absolute inset-y-0 w-1/2 rounded-full bg-gradient-to-r from-burgundy via-rose-gold to-burgundy animate-[shimmer_1.6s_infinite_linear]" />
      </div>

      <p className="mt-3 text-xs font-medium text-plum/60">{text}</p>
    </div>
  );
}
