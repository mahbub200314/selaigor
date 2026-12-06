import Link from "next/link";
import Heading from "@/components/heading";
import ProductCard from "@/components/prductCard";
import HomeSectionError from "@/components/HomeSectionError";

export default function ProductCollectionSection({
  products,
  collection,
  eyebrow,
  title,
  highlight,
  description,
  visibleLimit = 8,
  loadError = false,
  hideWhenEmpty = false,
  onRetry,
}) {
  const visibleProducts = products.slice(0, visibleLimit);

  if (hideWhenEmpty && !loadError && visibleProducts.length === 0) {
    return null;
  }

  return (
    <section className="bg-cream px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
      <Heading
        eyebrow={eyebrow}
        title={title}
        highlight={highlight}
        description={description}
      />

      {loadError ? (
        <HomeSectionError
          message="Products could not be loaded right now."
          onRetry={onRetry}
        />
      ) : visibleProducts.length === 0 ? (
        <p className="py-10 text-center text-sm text-plum/70">
          No products are available right now.
        </p>
      ) : (
        <div className="mx-auto max-w-[92rem]">
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductCard
                className="min-w-0"
                imageHeight="clamp(300px, 32vw, 450px)"
                key={product.slug}
                product={product}
              />
            ))}
          </div>
          {products.length > visibleLimit && (
            <div className="mt-10 text-center">
              <Link
                className="inline-flex items-center gap-2 border border-plum px-7 py-3 text-sm font-semibold text-plum transition hover:bg-plum hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-plum"
                href={collection === "all" ? "/shop" : `/shop?collection=${collection}`}
              >
                View all products
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
