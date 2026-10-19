import api from "@/lib/axios";
import Heading from "@/components/heading";
import ProductCard from "@/components/prductCard";

export const instant = false;

export default async function CategoryProductsPage({ params }) {
  const { slug } = await params;
  let products;

  try {
    const response = await api.get(
      `/products/category/${encodeURIComponent(slug)}`
    );
    const items = response.data?.data;

    if (!Array.isArray(items)) {
      throw new Error("Unexpected category products response");
    }

    products = items.map((product) => ({
      slug: product.slug,
      title: product.title,
      image: product.images?.[0] ?? product.image ?? null,
      price: product.price,
      discountPrice: product.discount_price ?? product.discountPrice ?? null,
      category: product.category,
      mainCategory: product.mainCategory,
    }));
  } catch (error) {
    console.error(`Unable to fetch products for category "${slug}":`, error);
    throw error;
  }

  const categoryName =
    products[0]?.category ?? slug.replaceAll("-", " ");

  return (
    <main className="min-h-[60vh] bg-cream px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="mx-auto max-w-[92rem]">
        <Heading
          eyebrow="EXPLORE OUR COLLECTION"
          title="Shop"
          highlight={`${categoryName} · ${products[0]?.mainCategory === "kids" ? "Kids" : "Women"}`}
          description={`Discover products from our ${categoryName} collection.`}
        />

        {products.length === 0 ? (
          <p className="py-10 text-center text-sm text-plum/70">
            No products are available in this category yet.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                className="min-w-0"
                imageHeight="clamp(300px, 32vw, 450px)"
                key={product.slug}
                product={product}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}