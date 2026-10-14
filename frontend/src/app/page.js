import Hero from "@/components/Hero";
import { Suspense } from "react";
import CategoriesPage from "./home/categories/page";
import NewArrivals from "./home/newArrivals/page";
import FlashSale from "./home/flashSale/page";
import AllProducts from "./home/allProducts/page";

export default function Home() {
  return (
    <div>
      <Suspense fallback={<div className="min-h-[420px] bg-slate-950 lg:min-h-[560px]" />}>
        <Hero />
        <CategoriesPage/>
        <NewArrivals/>
        <FlashSale/>
        <AllProducts/>
      </Suspense>
    </div>
  );
}
