import Hero from "@/components/Hero";
import { Suspense } from "react";
import CategoriesPage from "./home/categories/page";
import NewArrivals from "./home/newArrivals/page";
// import FlashSale from "./home/flashSale/page";
// import AllProducts from "./home/allProducts/page";
import WomenCollection from "./home/collectionBanner/womenCollection/page";
import KidsCollection from "./home/collectionBanner/kidsCollection/page";
import WomenProducts from "./home/womenProducts/page";
import KidsProducts from "./home/kidsProducts/page";
import MotherChildMatching from "./home/motherChildMatching/page";
import HowItWorksPreview from "./home/howItWorks/page";
import api from "@/lib/axios";
import { getHeroSlides } from "@/components/Hero";
import { connection } from "next/server";


async function getItems(path) {
  try {
    const response = await api.get(path);
    const items = response.data?.data;
    if (!Array.isArray(items)) throw new Error(`Unexpected response from ${path}`);
    return items;
  } catch (error) {
    console.error(`Unable to fetch ${path}:`, error);
    return null;
  }
}

async function getHowItWorksContent() {
  try {
    const response = await api.get("/how-it-works");
    const content = response.data?.data;
    if (!content || !Array.isArray(content.steps)) throw new Error("Unexpected How It Works response");
    return content;
  } catch (error) {
    console.error("Unable to fetch How It Works content:", error);
    return null;
  }
}

async function getHomeData() {
  // Each await deliberately keeps the homepage API requests in this exact order.
  const heroSlides = await getHeroSlides();
  const categories = await getItems("/categories");
  const newArrivals = await getItems("/products/new-arrivals");
  const products = await getItems("/products");
  const matchingProducts = await getItems("/products/mother-child-matching");
  const howItWorks = await getHowItWorksContent();

  return { heroSlides, categories, newArrivals, products, matchingProducts, howItWorks };
}

async function HomeContent() {
  // This is the Cache Components-compatible way to run this data loading per request.
  await connection();
  const homeData = await getHomeData();

  return (
    <div>
      <Suspense fallback={<div className="min-h-[420px] bg-plum lg:min-h-[560px]" />}>
        <Hero initialSlides={homeData.heroSlides} />
      </Suspense>


      <CategoriesPage initialCategories={homeData.categories} />
      <NewArrivals initialProducts={homeData.newArrivals} />
      <WomenCollection />
      <WomenProducts initialProducts={homeData.products} />
      <KidsCollection />
      <KidsProducts initialProducts={homeData.products} />
      
      <Suspense fallback={<div className="min-h-[50vh] bg-cream" />}>
        <MotherChildMatching initialProducts={homeData.matchingProducts} />
      </Suspense>

      <Suspense fallback={<div className="min-h-[50vh] bg-beige/35" />}>
        <HowItWorksPreview initialContent={homeData.howItWorks} />
      </Suspense>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-cream" />}>
      <HomeContent />
    </Suspense>
  );
}
