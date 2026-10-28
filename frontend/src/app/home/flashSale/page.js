import { Suspense } from "react";
import api from "@/lib/axios";
import ProductCollectionSection from "@/components/ProductCollectionSection";

async function FlashSaleContent() {
  let products;

  try {
    const response = await api.get("/products/flash-sale");
    const items = response.data?.data;

    if (!Array.isArray(items)) {
      throw new Error("Unexpected flash sale products response");
    }

    if (items.length === 0) {
      return null;
    }

    products = items.map((product) => ({
      slug: product.slug,
      title: product.title,
      image: product.images?.[0] ?? product.image ?? null,
      price: product.original_price ?? product.price,
      discountPrice: product.sale_price ?? product.discount_price ?? null,
      mainCategory: product.mainCategory,
    }));
  } catch (error) {
    console.error("Unable to fetch flash sale products:", error);
    throw error;
  }

  return (
    <ProductCollectionSection
      collection="flash-sale"
      description="Shop special prices on selected pieces while the offer lasts."
      eyebrow="LIMITED-TIME OFFERS"
      highlight="Sale"
      products={products}
      title="Flash"
    />
  );
}

export default function FlashSale() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <p className="text-gray-600">Loading products...</p>
        </div>
      }
    >
      <FlashSaleContent />
    </Suspense>
  );
}
