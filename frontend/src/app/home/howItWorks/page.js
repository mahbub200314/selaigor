import api from "@/lib/axios";
import HowItWorksSection from "@/components/HowItWorksSection";

export const instant = false;

export default async function HowItWorksPreview() {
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

  return <HowItWorksSection compact content={content} />;
}
