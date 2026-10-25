import { Suspense } from "react";
import api from "@/lib/axios";
import ProductCollectionSection from "@/components/ProductCollectionSection";

async function KidsProductsContent({ initialProducts } = {}) {
  let products = initialProducts ?? [];
  let loadError = initialProducts === null;

  if (initialProducts === undefined) {
    try {
      const response = await api.get("/products");
      products = response.data?.data;
      if (!Array.isArray(products)) throw new Error("Unexpected products response");
    } catch (error) {
      console.error("Unable to fetch kids' products:", error);
      loadError = true;
    }
  }

  products = products
      .filter((product) => product.mainCategory === "kids")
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
      collection="kids"
      description="Explore comfortable styles made for every little adventure."
      eyebrow="MADE FOR LITTLE ONES"
      highlight="Collection"
      products={products}
      loadError={loadError}
      title="Kids'"
    />
  );
}

export default function KidsProducts({ initialProducts } = {}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <p className="text-gray-600">Loading kids&apos; products...</p>
        </div>
      }
    >
      <KidsProductsContent initialProducts={initialProducts} />
    </Suspense>
  );
}
