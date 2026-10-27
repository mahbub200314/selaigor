export default function ProductDetailsLoading() {
  return (
    <main className="mx-auto min-h-screen max-w-[92rem] px-4 py-10 sm:px-6 lg:px-8 bg-cream">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        {/* Left: Product Images Gallery Skeleton */}
        <div className="space-y-4">
          <div className="relative aspect-[3/4] w-full rounded-2xl bg-beige/60 animate-pulse overflow-hidden shadow-xs" />
          <div className="flex gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="size-20 rounded-xl bg-beige/50 animate-pulse shrink-0"
              />
            ))}
          </div>
        </div>

        {/* Right: Product Information Skeleton */}
        <div className="space-y-6 pt-2">
          {/* Category & Badge */}
          <div className="flex items-center gap-3">
            <div className="h-4 w-24 rounded-full bg-rose-gold/30 animate-pulse" />
            <div className="h-4 w-14 rounded-full bg-plum/20 animate-pulse" />
          </div>

          {/* Title */}
          <div className="space-y-3">
            <div className="h-8 w-4/5 rounded-md bg-plum/20 animate-pulse sm:h-10" />
            <div className="h-8 w-1/2 rounded-md bg-plum/15 animate-pulse sm:h-10" />
          </div>

          {/* Price */}
          <div className="h-7 w-32 rounded bg-burgundy/25 animate-pulse" />

          {/* Description */}
          <div className="space-y-2 border-y border-plum/10 py-5">
            <div className="h-3.5 w-full rounded bg-plum/10 animate-pulse" />
            <div className="h-3.5 w-5/6 rounded bg-plum/10 animate-pulse" />
            <div className="h-3.5 w-4/6 rounded bg-plum/10 animate-pulse" />
          </div>

          {/* Sizes */}
          <div className="space-y-2.5">
            <div className="h-4 w-28 rounded bg-plum/15 animate-pulse" />
            <div className="flex gap-2.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="size-11 rounded-lg bg-beige animate-pulse" />
              ))}
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-4 flex gap-4">
            <div className="h-14 flex-1 rounded-xl bg-burgundy/40 animate-pulse shadow-md" />
            <div className="size-14 rounded-xl bg-beige animate-pulse shrink-0" />
          </div>
        </div>
      </div>
    </main>
  );
}

