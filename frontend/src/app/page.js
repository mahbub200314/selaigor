import { Suspense } from "react";
import Hero from "@/components/Hero";
import CategoriesPage from "./home/categories/page";
import NewArrivals from "./home/newArrivals/page";
import WomenCollection from "./home/collectionBanner/womenCollection/page";
import KidsCollection from "./home/collectionBanner/kidsCollection/page";
import WomenProducts from "./home/womenProducts/page";
import KidsProducts from "./home/kidsProducts/page";
import BestSelling from "./home/bestSelling/page";
import MotherChildMatching from "./home/motherChildMatching/page";
import HowItWorksPreview from "./home/howItWorks/page";
import HeroSkeleton from "@/components/loading/HeroSkeleton";
import HomeSkeleton from "@/components/loading/HomeSkeleton";
import ProductGridSkeleton from "@/components/loading/ProductGridSkeleton";
import { connection } from "next/server";
import FlashSale from "./home/flashSale/page";

async function HomeContent() {
  await connection();

  return (
    <div>
      <Suspense fallback={<HeroSkeleton />}>
        <Hero />
      </Suspense>
      <FlashSale/>
      <CategoriesPage />
      <NewArrivals />
      <WomenCollection />
      <WomenProducts />
      <KidsCollection />
      <KidsProducts />
      <BestSelling />

      <Suspense
        fallback={
          <ProductGridSkeleton count={4} title="Mother & Child Matching" />
        }
      >
        <MotherChildMatching />
      </Suspense>

      <Suspense
        fallback={
          <div className="min-h-[40vh] bg-beige/30 flex items-center justify-center p-8">
            <div className="h-8 w-48 rounded bg-plum/15 animate-pulse" />
          </div>
        }
      >
        <HowItWorksPreview />
      </Suspense>
    </div>
  );
}


export const metadata = {
  title: "Women's & Kids' Clothing",
  description:
    "Shop stylish women's and kids' clothing at Selaigor. Discover beautiful outfits for every occasion.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Women's & Kids' Clothing",
    description:
      "Shop stylish women's and kids' clothing at Selaigor.",
    url: "/",
    type: "website",
  },
};

export default function Home() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}
