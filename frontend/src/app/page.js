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

export default function Home() {
  return (
    <div >
      <Suspense fallback={<div className="min-h-[420px] bg-slate-950 lg:min-h-[560px]" />}>
        <Hero />
        <CategoriesPage/>
        <NewArrivals/>
        <WomenCollection/>
        <WomenProducts/>
        {/* <FlashSale/> */}
        <KidsCollection/>
        <KidsProducts/>
        <MotherChildMatching/>
        <HowItWorksPreview/>
        {/* <AllProducts/> */}
      </Suspense>
    </div>
  );
}
