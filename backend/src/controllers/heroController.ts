
import { Request, Response } from "express";
import {
  createHeroSlide,
  deleteHeroSlide,
  getActiveHeroSlides,
  getAllHeroSlides,
  updateHeroSlide,
  type HeroSlideInput,
} from "../models/heroModel";

const MAX_HERO_SLIDES = 3;

function parseHeroSlideInput(body: unknown): HeroSlideInput | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const source = body as Record<string, unknown>;
  const category = typeof source.category === "string" ? source.category.trim() : "";
  const title = typeof source.title === "string" ? source.title.trim() : "";
  const description = typeof source.description === "string" ? source.description.trim() : "";
  const imageUrl = typeof source.image_url === "string" ? source.image_url.trim() : "";
  const buttonText = typeof source.button_text === "string" ? source.button_text.trim() : "";
  const buttonLink = typeof source.button_link === "string" ? source.button_link.trim() : "";
  const sortOrder = Number(source.sort_order);
  const isActive = source.is_active === true;
  const validImageUrl = /^\/(?!\/)\S+|^https:\/\/\S+$/i.test(imageUrl);
  const validButtonLink = /^\/(?!\/)\S*|^https:\/\/\S+$/i.test(buttonLink);

  if (
    category.length < 1 || category.length > 100 ||
    title.length < 1 || title.length > 255 ||
    description.length > 65535 ||
    imageUrl.length > 255 || !validImageUrl ||
    buttonText.length < 1 || buttonText.length > 100 ||
    buttonLink.length > 255 || !validButtonLink ||
    !Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 9999 ||
    typeof source.is_active !== "boolean"
  ) {
    return null;
  }

  return { category, title, description, imageUrl, buttonText, buttonLink, sortOrder, isActive };
}

export const getHeroSlides = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const slides = await getActiveHeroSlides();

    res.status(200).json({
      success: true,
      count: slides.length,
      data: slides,
    });
  } catch (error) {
    console.error("Error fetching hero slides:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch hero slides",
    });
  }
};

export const getAdminHeroSlides = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const slides = await getAllHeroSlides();
    res.status(200).json({ success: true, count: slides.length, data: slides });
  } catch (error) {
    console.error("Error fetching hero slides for admin:", error);
    res.status(500).json({ success: false, message: "Failed to fetch hero slides." });
  }
};

export const createHeroSlideForAdmin = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const slide = parseHeroSlideInput(req.body);
  if (!slide) {
    res.status(400).json({ success: false, message: "Provide valid hero slide content and image details." });
    return;
  }

  try {
    if ((await getAllHeroSlides()).length >= MAX_HERO_SLIDES) {
      res.status(409).json({ success: false, message: "A maximum of 3 hero slides can be managed." });
      return;
    }
    const id = await createHeroSlide(slide);
    res.status(201).json({ success: true, message: "Hero slide created.", data: { id } });
  } catch (error) {
    console.error("Failed to create hero slide:", error);
    res.status(500).json({ success: false, message: "Could not create hero slide." });
  }
};

export const updateHeroSlideForAdmin = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = Number(req.params.id);
  const slide = parseHeroSlideInput(req.body);
  if (!Number.isInteger(id) || id < 1 || !slide) {
    res.status(400).json({ success: false, message: "Invalid hero slide ID or slide details." });
    return;
  }

  try {
    if (!await updateHeroSlide(id, slide)) {
      res.status(404).json({ success: false, message: "Hero slide not found." });
      return;
    }
    res.status(200).json({ success: true, message: "Hero slide updated." });
  } catch (error) {
    console.error("Failed to update hero slide:", error);
    res.status(500).json({ success: false, message: "Could not update hero slide." });
  }
};

export const deleteHeroSlideForAdmin = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ success: false, message: "Invalid hero slide ID." });
    return;
  }

  try {
    if (!await deleteHeroSlide(id)) {
      res.status(404).json({ success: false, message: "Hero slide not found." });
      return;
    }
    res.status(200).json({ success: true, message: "Hero slide deleted." });
  } catch (error) {
    console.error("Failed to delete hero slide:", error);
    res.status(500).json({ success: false, message: "Could not delete hero slide." });
  }
};