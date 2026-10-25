import { Suspense } from "react";
import api from "@/lib/axios";
import ProductCollectionSection from "@/components/ProductCollectionSection";

async function WomenProductsContent({ initialProducts } = {}) {
  let products = initialProducts ?? [];
  let loadError = initialProducts === null;

  if (initialProducts === undefined) {
    try {
      const response = await api.get("/products");
      products = response.data?.data;
      if (!Array.isArray(products)) throw new Error("Unexpected products response");
    } catch (error) {
      console.error("Unable to fetch women's products:", error);
      loadError = true;
    }
  }

  products = products
      .filter(
        (product) =>
          product.mainCategory === "women" && !product.isMotherChildMatching,
      )
      .map((product) => ({
        slug: product.slug,
        title: product.title,
        image: product.images?.[0] ?? product.image ?? null,
        price: product.price,
        discountPrice: product.discount_price ?? product.discountPrice ?? null,
        createdAt: product.created_at,
    }));

  return (
    <ProductCollectionSection
      collection="women"
      description="Explore pieces curated for every beautiful moment."
      eyebrow="CURATED FOR HER"
      highlight="Collection"
      products={products}
      loadError={loadError}
      title="Women's"
    />
  );
}

export default function WomenProducts({ initialProducts } = {}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <p className="text-gray-600">Loading women&apos;s products...</p>
        </div>
      }
    >
      <WomenProductsContent initialProducts={initialProducts} />
    </Suspense>
  );
}
