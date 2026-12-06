import { Suspense } from "react";
import api from "@/lib/axios";
import Heading from "@/components/heading";
import NewArrivalsProducts from "@/components/NewArrivalsProducts";
import HomeSectionError from "@/components/HomeSectionError";

async function NewArrivalsContent({ initialProducts } = {}) {
  let newArrivals = initialProducts ?? [];
  let loadError = initialProducts === null;

  if (initialProducts === undefined) {
    try {
      const response = await api.get("/products/new-arrivals");
      const products = response.data?.data;
      if (!Array.isArray(products)) {
        throw new Error("Unexpected new arrivals response");
      }
      newArrivals = products;
    } catch (error) {
      console.error("Unable to fetch new arrivals:", error);
      loadError = true;
    }
  }

  newArrivals = newArrivals.map((product) => ({
      slug: product.slug,
      title: product.title,
      image: product.images?.[0] ?? product.image ?? null,
      price: product.price,
      discountPrice: product.discount_price ?? product.discountPrice ?? null,
      mainCategory: product.mainCategory,
      isNew: true,
  }));

  if (!loadError && newArrivals.length === 0) {
    return null;
  }

  return (
    <section className="bg-cream px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
      <Heading
        eyebrow="JUST ARRIVED"
        title="New"
        highlight="Arrivals"
        description="Explore the latest additions to our collection."
      />

      {loadError ? (
        <HomeSectionError message="New arrivals could not be loaded right now." />
      ) : (
        <div className="mx-auto max-w-[92rem]">
          <NewArrivalsProducts products={newArrivals} />
        </div>
      )}
    </section>
  );
}

export default function NewArrivals({ initialProducts } = {}) {
  return (
    <Suspense fallback={null}>
      <NewArrivalsContent initialProducts={initialProducts} />
    </Suspense>
  );
}
