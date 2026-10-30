import api from "@/lib/axios";
import CatalogProducts from "@/components/CatalogProducts";

export const instant = false;

function toProductCard(product, collection) {
  const isFlashSale = collection === "flash-sale";

  return {
    ...product,
    slug: product.slug,
    title: product.title,
    image: product.images?.[0] ?? product.image ?? null,
    price: isFlashSale
      ? product.original_price ?? product.price
      : product.price ?? product.original_price,
    discountPrice: isFlashSale
      ? product.sale_price ?? product.discount_price ?? product.discountPrice ?? null
      : product.discount_price ?? product.discountPrice ?? null,
    category: product.category ?? "",
    mainCategory: product.mainCategory ?? "women",
    createdAt: product.created_at ?? product.createdAt,
  };
}

export default async function ShopPage({ searchParams }) {
  const params = await searchParams;
  const collection = params?.collection ?? "all";
  const search = typeof params?.q === "string" ? params.q.trim() : "";
  const endpointByCollection = {
    "flash-sale": "/products/flash-sale",
    "new-arrivals": "/products/new-arrivals",
    "best-sellers": "/products/top-selling",
    "top-women": "/products/top-selling/women",
    "top-kids": "/products/top-selling/kids",
    "mother-child-matching": "/products/mother-child-matching",
  };
  const endpoint = endpointByCollection[collection] ?? "/products";
  let products;

  try {
    const response = await api.get(endpoint);
    const items = response.data?.data;

    if (!Array.isArray(items)) {
      throw new Error("Unexpected products response");
    }

    products = items.map((product) => toProductCard(product, collection));
  } catch (error) {
    console.error(`Unable to load ${collection} products:`, error);
    throw error;
  }

  return <CatalogProducts collection={collection} initialSearch={search} products={products} />;
}
