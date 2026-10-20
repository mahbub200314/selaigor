import api from "@/lib/axios";
import HowItWorksSection from "@/components/HowItWorksSection";

export const instant = false;

export default async function HowItWorksPage() {
  let content;

  try {
    const response = await api.get("/how-it-works");
    content = response.data?.data;

    if (!content || !Array.isArray(content.steps)) {
      throw new Error("Unexpected How It Works response");
    }
  } catch (error) {
    console.error("Unable to fetch How It Works content:", error);
    throw error;
  }

  return (
    <main className="min-h-screen">
      <HowItWorksSection content={content} />
    </main>
  );
}
