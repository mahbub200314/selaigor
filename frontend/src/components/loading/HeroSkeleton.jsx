export default function HeroSkeleton() {
  return (
    <section className="relative flex h-[80vh] min-h-[520px] w-full items-center overflow-hidden bg-gradient-to-br from-plum via-[#541c37] to-burgundy text-cream">
      {/* Background ambient shimmer */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-rose-gold/10 via-transparent to-black/40" />

      <div className="mx-auto flex h-full w-full max-w-[93.5rem] items-center justify-between gap-8 px-6 lg:px-12">
        {/* Left Column: Text Placeholders */}
        <div className="z-10 max-w-xl space-y-5">
          {/* Eyebrow badge */}
          <div className="h-4 w-32 rounded-full bg-rose-gold/30 animate-pulse" />

          {/* Heading lines */}
          <div className="space-y-3">
            <div className="h-10 w-3/4 rounded-md bg-cream/20 animate-pulse sm:h-14" />
            <div className="h-10 w-1/2 rounded-md bg-cream/15 animate-pulse sm:h-14" />
          </div>

          {/* Description line */}
          <div className="space-y-2 pt-2">
            <div className="h-3.5 w-full rounded bg-cream/10 animate-pulse" />
            <div className="h-3.5 w-4/5 rounded bg-cream/10 animate-pulse" />
          </div>

          {/* CTA Button placeholder */}
          <div className="pt-4">
            <div className="h-12 w-44 rounded-full bg-rose-gold/40 animate-pulse shadow-lg" />
          </div>
        </div>

        {/* Right Column: Hero Image Showcase Skeleton (Desktop) */}
        <div className="relative hidden h-4/5 w-[42%] items-center justify-center lg:flex">
          <div className="relative aspect-[3/4] h-full rounded-2xl border border-cream/10 bg-plum/60 p-3 shadow-2xl backdrop-blur-xs">
            <div className="h-full w-full rounded-xl bg-gradient-to-t from-black/40 via-cream/5 to-transparent animate-pulse" />
          </div>
        </div>
      </div>

      {/* Pagination dots skeleton */}
      <div className="absolute bottom-6 inset-x-0 flex items-center justify-center gap-2">
        <div className="h-2 w-8 rounded-full bg-rose-gold/80" />
        <div className="h-2 w-2 rounded-full bg-cream/30" />
        <div className="h-2 w-2 rounded-full bg-cream/30" />
      </div>
    </section>
  );
}

