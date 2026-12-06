import { Suspense } from "react";
import Hero from "@/components/Hero";
import HeroSkeleton from "@/components/loading/HeroSkeleton";
import HomeSkeleton from "@/components/loading/HomeSkeleton";
import LazyHomeSections from "@/components/home/LazyHomeSections";
import { connection } from "next/server";

async function HomeContent() {
  await connection();

  return (
    <div>
      <Suspense fallback={<HeroSkeleton />}>
        <Hero />
      </Suspense>
      <LazyHomeSections />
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
