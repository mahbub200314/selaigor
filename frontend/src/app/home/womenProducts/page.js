import { Suspense } from "react";
import api from "@/lib/axios";
import ProductCollectionSection from "@/components/ProductCollectionSection";

async function WomenProductsContent() {
  let products = [];
  let loadError = false;

  try {
    const response = await api.get("/products");
    const items = response.data?.data;

    if (!Array.isArray(items)) {
      throw new Error("Unexpected products response");
    }

    products = items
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
      }));
  } catch (error) {
    console.error("Unable to fetch women's products:", error);
    loadError = true;
  }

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

export default function WomenProducts() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <p className="text-gray-600">Loading women&apos;s products...</p>
        </div>
      }
    >
      <WomenProductsContent />
    </Suspense>
  );
}
