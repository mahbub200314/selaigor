import { Suspense } from "react";
import Hero from "@/components/Hero";
import CategoriesPage from "./home/categories/page";
import NewArrivals from "./home/newArrivals/page";
import WomenCollection from "./home/collectionBanner/womenCollection/page";
import KidsCollection from "./home/collectionBanner/kidsCollection/page";
import WomenProducts from "./home/womenProducts/page";
import KidsProducts from "./home/kidsProducts/page";
import MotherChildMatching from "./home/motherChildMatching/page";
import HowItWorksPreview from "./home/howItWorks/page";
import { connection } from "next/server";

async function HomeContent() {
  await connection();

  return (
    <div>
      <Suspense fallback={<div className="min-h-[80vh] bg-plum lg:min-h-[90vh]" />}>
        <Hero />
      </Suspense>

      <CategoriesPage />
      <NewArrivals />
      <WomenCollection />
      <WomenProducts />
      <KidsCollection />
      <KidsProducts />

      <Suspense fallback={<div className="min-h-[50vh] bg-cream" />}>
        <MotherChildMatching />
      </Suspense>

      <Suspense fallback={<div className="min-h-[50vh] bg-beige/35" />}>
        <HowItWorksPreview />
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
