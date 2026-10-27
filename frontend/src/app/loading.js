import BrandLoader from "@/components/loading/BrandLoader";
import HeroSkeleton from "@/components/loading/HeroSkeleton";
import CategorySkeleton from "@/components/loading/CategorySkeleton";

export default function Loading() {
  return (
    <div className="relative min-h-screen bg-cream">
      {/* Floating Center Brand Loader Card */}
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-cream/80 backdrop-blur-sm">
        <div className="rounded-3xl border border-plum/10 bg-white/95 p-6 shadow-2xl shadow-plum/10">
          <BrandLoader text="Loading Selaigor boutique…" />
        </div>
      </div>

      {/* Background Page Skeleton */}
      <div className="pointer-events-none opacity-40 select-none">
        <HeroSkeleton />
        <CategorySkeleton />
      </div>
    </div>
  );
}

