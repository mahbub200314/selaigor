import api from "@/lib/axios";
import ProductCollectionSection from "@/components/ProductCollectionSection";

export default async function FlashSale() {
  let products;

  try {
    const response = await api.get("/products/flash-sale");
    const items = response.data?.data;

    if (!Array.isArray(items)) {
      throw new Error("Unexpected flash sale products response");
    }

    products = items.map((product) => ({
      slug: product.slug,
      title: product.title,
      image: product.images?.[0] ?? product.image ?? null,
      price: product.original_price ?? product.price,
      discountPrice: product.sale_price ?? product.discount_price ?? null,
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
