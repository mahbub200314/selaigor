import api from "@/lib/axios";
import HeroSlider from "@/components/HeroSlider";

const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL ?? "";

function toImageUrl(imagePath) {
  if (!imagePath || imagePath.startsWith("http")) return imagePath;

  return `${backendUrl.replace(/\/$/, "")}/${imagePath.replace(/^\//, "")}`;
}

const FALLBACK_SLIDES = [
  {
    id: "fallback-women",
    image: "/womenbanner.jpg",
    title: "Style that feels like you",
    description: "Explore our latest collection of graceful dresses, kurtis, and everyday elegance.",
    buttonText: "Shop Women",
    buttonLink: "/shop?collection=women",
    category: "Women's Collection",
  },
];

export async function getHeroSlides() {
  try {
    const response = await api.get("/hero");
    const items = Array.isArray(response.data)
      ? response.data
      : response.data?.data ?? [];

    if (!items.length) {
      return FALLBACK_SLIDES;
    }

    return items.slice(0, 3).map((slide, index) => ({
      id: slide.id ?? slide._id ?? index,
      image: toImageUrl(slide.image_url ?? slide.image),
      title: slide.title ?? "",
      description: slide.description ?? "",
      buttonText: slide.button_text ?? slide.buttonText ?? "Discover collection",
      buttonLink: slide.button_link ?? slide.buttonLink ?? "#",
      category: slide.category ?? "New collection",
    }));
  } catch (error) {
    console.error("Unable to load hero slides:", error.message);
    return FALLBACK_SLIDES;
  }
}

export default async function Hero({ initialSlides } = {}) {
  const slides = initialSlides ?? (await getHeroSlides());

  return <HeroSlider slides={slides} />;
}
