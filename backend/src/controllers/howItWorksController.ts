import { Request, Response } from "express";
import {
  getHowItWorksContent,
  HowItWorksContent,
  updateHowItWorksContent,
} from "../models/howItWorksModel";

// Read the editable database content for the public page and homepage preview.
export const getHowItWorks = async (req: Request, res: Response) => {
  try {
    const content = await getHowItWorksContent();
    return res.status(200).json({ success: true, data: content });
  } catch (error) {
    console.error("Failed to fetch How It Works content:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch How It Works content.",
    });
  }
};

// Validate and save all five steps together so an incomplete edit cannot be published.
export const saveHowItWorks = async (req: Request, res: Response) => {
  const body = req.body as Partial<HowItWorksContent> | undefined;
  const validText = (value: unknown, maxLength: number): value is string =>
    typeof value === "string" && value.trim().length > 0 && value.length <= maxLength;

  if (
    !body ||
    !validText(body.title, 200) ||
    !validText(body.description, 1000) ||
    !Array.isArray(body.steps) ||
    body.steps.length !== 5 ||
    body.steps.some(
      (step, index) =>
        !step ||
        step.number !== index + 1 ||
        !validText(step.title, 200) ||
        !validText(step.description, 1000),
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide a title, description, and all five numbered steps.",
    });
  }

  try {
    const content = await updateHowItWorksContent({
      title: body.title.trim(),
      description: body.description.trim(),
      steps: body.steps.map((step) => ({
        number: step.number,
        title: step.title.trim(),
        description: step.description.trim(),
      })),
    });
    return res.status(200).json({ success: true, data: content });
  } catch (error) {
    console.error("Failed to save How It Works content:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save How It Works content.",
    });
  }
};
