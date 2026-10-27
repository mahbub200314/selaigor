import ProductGridSkeleton from "@/components/loading/ProductGridSkeleton";

export default function ShopLoading() {
  return (
    <main className="min-h-screen bg-cream py-8">
      {/* Top Banner Skeleton */}
      <div className="mx-auto max-w-[92rem] px-4 sm:px-6 lg:px-8 mb-8">
        <div className="flex flex-col items-center justify-center text-center space-y-3 py-6 border-b border-plum/10">
          <div className="h-3 w-36 rounded-full bg-rose-gold/30 animate-pulse" />
          <div className="h-8 w-60 rounded-md bg-plum/15 animate-pulse sm:h-10" />
          <div className="h-4 w-72 rounded bg-plum/10 animate-pulse" />
        </div>

        {/* Filter bar skeleton */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-2">
            <div className="h-9 w-24 rounded-full bg-beige animate-pulse" />
            <div className="h-9 w-24 rounded-full bg-beige animate-pulse" />
            <div className="h-9 w-28 rounded-full bg-beige animate-pulse" />
          </div>
          <div className="h-9 w-36 rounded-md bg-beige animate-pulse" />
        </div>
      </div>

      {/* Catalog Grid Skeleton */}
      <ProductGridSkeleton count={8} />
    </main>
  );
}

