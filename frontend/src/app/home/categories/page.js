import { Suspense } from "react";
import api from "@/lib/axios";
import Heading from "@/components/heading";
import CategorySlider from "@/components/CategorySlider";
import HomeSectionError from "@/components/HomeSectionError";

const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";

function toImageUrl(imagePath) {
  if (!imagePath || imagePath.startsWith("http")) return imagePath;

  return `${backendUrl.replace(/\/$/, "")}/${imagePath.replace(/^\//, "")}`;
}

async function CategoriesContent({ initialCategories } = {}) {
  let categories = initialCategories ?? [];
  let loadError = initialCategories === null;

  if (initialCategories === undefined) {
    try {
      const response = await api.get("/categories");
      categories = response.data?.data;
      if (!Array.isArray(categories)) {
        throw new Error("Unexpected categories response");
      }
    } catch (error) {
      console.error("Unable to fetch categories:", error);
      loadError = true;
    }
  }

  const categoryItems = categories.map((category, index) => ({
    id: category.id ?? category._id ?? index,
    name: category.name ?? "Category",
    slug: category.slug ?? "",
    mainCategory: category.mainCategory ?? "women",
    image: toImageUrl(category.image),
  }));

  return (
    <div className="py-4 pt-8">
      <header>
        <Heading
          eyebrow="EXPLORE OUR COLLECTION"
          title="Shop by"
          highlight="Category"
          description="Explore our women and kids collections, and find the right style for every occasion."
        />
      </header>
      <main>
        {loadError ? (
          <HomeSectionError message="Categories could not be loaded right now." />
        ) : (
          <CategorySlider categories={categoryItems} />
        )}
      </main>
    </div>
  );
}

export default function CategoriesPage({ initialCategories } = {}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <p className="text-gray-600">Loading categories...</p>
        </div>
      }
    >
      <CategoriesContent initialCategories={initialCategories} />
    </Suspense>
  );
}
