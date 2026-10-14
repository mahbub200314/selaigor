import api from "@/lib/axios";
import Heading from "@/components/heading";
import CategorySlider from "@/components/CategorySlider";

const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";

function toImageUrl(imagePath) {
  if (!imagePath || imagePath.startsWith("http")) return imagePath;

  return `${backendUrl.replace(/\/$/, "")}/${imagePath.replace(/^\//, "")}`;
}

export default async function CategoriesPage() {
  let categories;

  try {
    const response = await api.get("/categories");
    categories = response.data.data;
  } catch (error) {
    console.error("Unable to fetch categories:", error);
    throw error;
  }

  const categoryItems = (Array.isArray(categories) ? categories : []).map(
    (category, index) => ({
      id: category.id ?? category._id ?? index,
      name: category.name ?? "Category",
      slug: category.slug ?? "",
      image: toImageUrl(category.image),
    }),
  );

  return (
    <div className="py-4 pt-8">
      <header>
        <Heading
          eyebrow="EXPLORE OUR COLLECTION"
          title="Shop by"
          highlight="Category"
          description="Discover the latest trends in women's clothing. From casual wear to festive attire, find your perfect style in every category."
        />
      </header>
      <main>
        <CategorySlider categories={categoryItems} />
      </main>
    </div>
  );
}
