import HeroSkeleton from "./HeroSkeleton";
import CategorySkeleton from "./CategorySkeleton";
import ProductGridSkeleton from "./ProductGridSkeleton";

export default function HomeSkeleton() {
  return (
    <div className="min-h-screen bg-cream animate-fadeIn">
      {/* 1. Hero Banner Skeleton */}
      <HeroSkeleton />

      {/* 2. Categories Slider Skeleton */}
      <CategorySkeleton />

      {/* 3. New Arrivals Product Grid Skeleton */}
      <ProductGridSkeleton count={4} title="New Arrivals" />

      {/* 4. Women Collection Showcase Skeleton */}
      <div className="mx-auto max-w-[92rem] px-4 py-8 sm:px-6">
        <div className="h-64 w-full rounded-2xl bg-beige/40 animate-pulse mb-8" />
      </div>
      <ProductGridSkeleton count={4} title="Women's Collection" />
    </div>
  );
}

