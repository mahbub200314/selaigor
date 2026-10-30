import { Suspense } from "react";
import api from "@/lib/axios";
import ProductCollectionSection from "@/components/ProductCollectionSection";

async function BestSellingContent({ initialProducts } = {}) {
  let products = initialProducts ?? [];
  let loadError = initialProducts === null;

  if (initialProducts === undefined) {
    try {
      const response = await api.get("/products/top-selling");
      products = response.data?.data;
      if (!Array.isArray(products)) {
        throw new Error("Unexpected best sellers response");
      }
    } catch (error) {
      console.error("Unable to fetch best-selling products:", error);
      loadError = true;
    }
  }

  products = products
    .filter((product) => Number(product.stock) > 0)
    .map((product) => ({
      ...product,
      image: product.images?.[0] ?? product.image ?? null,
      discountPrice: product.discount_price ?? product.discountPrice ?? null,
      createdAt: product.created_at ?? product.createdAt,
    }));

  return (
    <ProductCollectionSection
      collection="best-sellers"
      description="Discover the styles our customers love most."
      eyebrow="MOST LOVED"
      highlight="Sellers"
      products={products}
      loadError={loadError}
      title="Best"
    />
  );
}

export default function BestSelling({ initialProducts } = {}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <p className="text-gray-600">Loading best sellers...</p>
        </div>
      }
    >
      <BestSellingContent initialProducts={initialProducts} />
    </Suspense>
  );
}
