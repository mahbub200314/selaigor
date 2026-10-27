export default function CategorySkeleton() {
  return (
    <section className="px-4 py-8 pb-14 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[92rem]">
        {/* Section Heading Skeleton */}
        <div className="mb-8 flex flex-col items-center text-center space-y-2.5">
          <div className="h-3 w-36 rounded-full bg-rose-gold/30 animate-pulse" />
          <div className="h-8 w-64 rounded-md bg-plum/15 animate-pulse sm:h-10" />
          <div className="h-3.5 w-80 max-w-full rounded bg-plum/10 animate-pulse" />
        </div>

        {/* Category Cards Carousel Grid Skeleton */}
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4 lg:gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="relative h-[20rem] overflow-hidden bg-plum/90 sm:h-[27rem] lg:h-[31rem]"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent animate-pulse" />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 space-y-2">
                <div className="h-6 w-3/4 rounded bg-cream/30 animate-pulse sm:h-8" />
                <div className="h-3 w-16 rounded bg-cream/20 animate-pulse" />
                <div className="h-8 w-28 rounded bg-cream/40 animate-pulse mt-2" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

