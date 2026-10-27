export default function ProductCardSkeleton() {
  return (
    <article className="relative bg-cream pb-6">
      {/* Product Image Frame */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-beige/50 animate-pulse">
        {/* Placeholder tag in corner */}
        <div className="absolute left-3 top-3 h-5 w-12 rounded-full bg-plum/20" />
        {/* Wishlist button placeholder */}
        <div className="absolute right-3 top-3 size-9 rounded-full bg-white/70 shadow-xs" />
        {/* Subtle gradient shimmer */}
        <div className="absolute inset-0 bg-gradient-to-t from-plum/10 via-transparent to-transparent" />
      </div>

      {/* Product Details Skeleton */}
      <div className="border-b border-plum/10 bg-cream py-4 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="h-4 w-3/5 rounded bg-plum/15 animate-pulse" />
          <div className="h-4 w-1/4 rounded bg-burgundy/25 animate-pulse" />
        </div>
        <div className="h-3 w-2/5 rounded bg-plum/10 animate-pulse" />
      </div>
    </article>
  );
}

