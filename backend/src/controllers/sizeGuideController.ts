import { Request, Response } from "express";
import {
  getSizeGuideContent,
  SizeGuideContent,
  updateSizeGuideContent,
} from "../models/sizeGuideModel";

// Serve editable size, ordering, and payment instructions to the public guide page.
export const getSizeGuide = async (req: Request, res: Response) => {
  try {
    const content = await getSizeGuideContent();
    return res.status(200).json({ success: true, data: content });
  } catch (error) {
    console.error("Failed to fetch Size Guide content:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch Size Guide content.",
    });
  }
};

// Keep the six guide sections complete and ordered when an admin saves edits.
export const saveSizeGuide = async (req: Request, res: Response) => {
  const body = req.body as Partial<SizeGuideContent> | undefined;
  const validText = (value: unknown): value is string =>
    typeof value === "string" && value.trim().length > 0 && value.length <= 2000;
  const validImageUrl = (value: unknown): value is string => {
    if (typeof value !== "string" || value.length > 500) return false;
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  };

  if (
    !body ||
    !validText(body.title) ||
    !validText(body.description) ||
    !validImageUrl(body.womenImageUrl) ||
    !validImageUrl(body.kidsImageUrl) ||
    !Array.isArray(body.sections) ||
    body.sections.length !== 6 ||
    body.sections.some(
      (section, index) =>
        !section ||
        section.number !== index + 1 ||
        !validText(section.title) ||
        !validText(section.description),
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "Provide a title, introduction, and all six numbered guide sections.",
    });
  }

  try {
    const content = await updateSizeGuideContent({
      title: body.title.trim(),
      description: body.description.trim(),
      womenImageUrl: body.womenImageUrl,
      kidsImageUrl: body.kidsImageUrl,
      sections: body.sections.map((section) => ({
        number: section.number,
        title: section.title.trim(),
        description: section.description.trim(),
      })),
    });
    return res.status(200).json({ success: true, data: content });
  } catch (error) {
    console.error("Failed to save Size Guide content:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save Size Guide content.",
    });
  }
};
