import { Suspense } from "react";
import api from "@/lib/axios";
import ProductCollectionSection from "@/components/ProductCollectionSection";

async function KidsProductsContent() {
  let products = [];
  let loadError = false;

  try {
    const response = await api.get("/products");
    const items = response.data?.data;

    if (!Array.isArray(items)) {
      throw new Error("Unexpected products response");
    }

    products = items
      .filter((product) => product.mainCategory === "kids")
      .map((product) => ({
        slug: product.slug,
        title: product.title,
        image: product.images?.[0] ?? product.image ?? null,
        price: product.price,
        discountPrice: product.discount_price ?? product.discountPrice ?? null,
      }));
  } catch (error) {
    console.error("Unable to fetch kids' products:", error);
    loadError = true;
  }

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

export default function KidsProducts() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <p className="text-gray-600">Loading kids&apos; products...</p>
        </div>
      }
    >
      <KidsProductsContent />
    </Suspense>
  );
}
