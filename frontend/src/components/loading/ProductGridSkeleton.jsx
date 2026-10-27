import ProductCardSkeleton from "./ProductCardSkeleton";

export default function ProductGridSkeleton({ count = 4, title = null }) {
  return (
    <section className="mx-auto max-w-[92rem] px-4 py-8 sm:px-6 lg:px-8">
      {title && (
        <div className="mb-8 flex flex-col items-center text-center space-y-2">
          <div className="h-3 w-32 rounded-full bg-rose-gold/30 animate-pulse" />
          <h2 className="h-8 w-64 rounded-md bg-plum/15 animate-pulse sm:h-9" />
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 lg:gap-8">
        {Array.from({ length: count }).map((_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    </section>
  );
}

