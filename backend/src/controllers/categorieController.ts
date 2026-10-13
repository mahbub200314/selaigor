import { Request, Response } from "express";
import { getAllCategories } from "../models/categoryModel";

export const getCategories = async (
  req: Request,
  res: Response
) => {
  try {
    const categories = await getAllCategories();

    res.status(200).json({
      success: true,
      data: categories
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch categories"
    });
  }
};