import { Suspense } from "react";
import api from "@/lib/axios";
import HowItWorksSection from "@/components/HowItWorksSection";
import HomeSectionError from "@/components/HomeSectionError";

export const instant = false;

async function HowItWorksPreviewContent({ initialContent } = {}) {
  let content = initialContent;
  let loadError = initialContent === null;

  if (initialContent === undefined) {
    try {
      const response = await api.get("/how-it-works");
      content = response.data?.data;
      if (!content || !Array.isArray(content.steps)) {
        throw new Error("Unexpected How It Works response");
      }
    } catch (error) {
      console.error("Unable to fetch How It Works content:", error);
      loadError = true;
    }
  }

  if (loadError) {
    return (
      <section className="bg-beige/35 px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
        <HomeSectionError message="How It Works content could not be loaded right now." />
      </section>
    );
  }

  return <HowItWorksSection compact content={content} />;
}

export default function HowItWorksPreview({ initialContent } = {}) {
  return (
    <Suspense fallback={<div className="min-h-[50vh] bg-beige/35" />}>
      <HowItWorksPreviewContent initialContent={initialContent} />
    </Suspense>
  );
}
