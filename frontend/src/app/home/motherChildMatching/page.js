import { Suspense } from "react";
import api from "@/lib/axios";
import ProductCollectionSection from "@/components/ProductCollectionSection";

export const instant = false;

async function MotherChildMatchingContent() {
  let products = [];
  let loadError = false;

  try {
    const response = await api.get("/products/mother-child-matching");
    const items = response.data?.data;

    if (!Array.isArray(items)) {
      throw new Error("Unexpected mother-child matching products response");
    }

    products = items.map((product) => ({
      slug: product.slug,
      title: product.title,
      image: product.images?.[0] ?? product.image ?? null,
      price: product.price,
      discountPrice: product.discount_price ?? product.discountPrice ?? null,
    }));
  } catch (error) {
    console.error("Unable to fetch mother-child matching products:", error);
    loadError = true;
  }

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

export default function MotherChildMatching() {
  return (
    <Suspense fallback={<div className="min-h-[50vh] bg-cream" />}>
      <MotherChildMatchingContent />
    </Suspense>
  );
}
