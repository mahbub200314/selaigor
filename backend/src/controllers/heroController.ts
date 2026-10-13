
import { Request, Response } from "express";
import { getActiveHeroSlides } from "../models/heroModel";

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