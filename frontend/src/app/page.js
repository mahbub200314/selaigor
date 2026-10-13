import Hero from "@/components/Hero";
import { Suspense } from "react";

export default function Home() {
  return (
    <div>
      <Suspense fallback={<div className="min-h-[420px] bg-slate-950 lg:min-h-[560px]" />}>
        <Hero />
      </Suspense>
    </div>
  );
}
