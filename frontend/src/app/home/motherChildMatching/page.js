import { Suspense } from "react";
import api from "@/lib/axios";
import ProductCollectionSection from "@/components/ProductCollectionSection";

export const instant = false;

async function MotherChildMatchingContent({ initialProducts } = {}) {
  let products = initialProducts ?? [];
  let loadError = initialProducts === null;

  if (initialProducts === undefined) {
    try {
      const response = await api.get("/products/mother-child-matching");
      products = response.data?.data;
      if (!Array.isArray(products)) {
        throw new Error("Unexpected mother-child matching products response");
      }
    } catch (error) {
      console.error("Unable to fetch mother-child matching products:", error);
      loadError = true;
    }
  }

  products = products.map((product) => ({
      slug: product.slug,
      title: product.title,
      image: product.images?.[0] ?? product.image ?? null,
      price: product.price,
      discountPrice: product.discount_price ?? product.discountPrice ?? null,
        createdAt: product.created_at,
  }));

  return (
    <ProductCollectionSection
      collection="mother-child-matching"
      description="Celebrate together with coordinated looks for mothers and their daughters or sons."
      eyebrow="MATCHING MOMENTS"
      highlight="Matching"
      products={products}
      loadError={loadError}
      title="Mother & Child"
      visibleLimit={8}
    />
  );
}

export default function MotherChildMatching({ initialProducts } = {}) {
  return (
    <Suspense fallback={<div className="min-h-[50vh] bg-cream" />}>
      <MotherChildMatchingContent initialProducts={initialProducts} />
    </Suspense>
  );
}
