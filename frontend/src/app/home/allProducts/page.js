import { Suspense } from "react";
import api from "@/lib/axios";
import ProductCollectionSection from "@/components/ProductCollectionSection";

async function AllProductsContent() {
  let products;

  try {
    const response = await api.get("/products");
    const items = response.data?.data;

    if (!Array.isArray(items)) {
      throw new Error("Unexpected products response");
    }

    products = items.map((product) => ({
      slug: product.slug,
      title: product.title,
      image: product.images?.[0] ?? product.image ?? null,
      price: product.price,
      discountPrice: product.discount_price ?? product.discountPrice ?? null,
      mainCategory: product.mainCategory,
      createdAt: product.created_at,
    }));
  } catch (error) {
    console.error("Unable to fetch all products:", error);
    throw error;
  }

  return (
    <ProductCollectionSection
      collection="all"
      description="Explore every piece from our latest collection."
      eyebrow="SELAIGOR COLLECTION"
      highlight="Products"
      products={products}
      title="All"
    />
  );
}

export default function AllProducts() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <p className="text-gray-600">Loading products...</p>
        </div>
      }
    >
      <AllProductsContent />
    </Suspense>
  );
}
