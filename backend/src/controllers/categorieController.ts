import { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { createCategory, getAllCategories } from "../models/categoryModel";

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

export const createCategoryForAdmin = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const body = req.body as Record<string, unknown> | null;
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const mainCategory =
    typeof body?.mainCategory === "string"
      ? body.mainCategory.trim().toLowerCase()
      : "";

  if (
    name.length < 1 ||
    name.length > 100 ||
    mainCategory.length < 1 ||
    mainCategory.length > 100
  ) {
    res.status(400).json({
      success: false,
      message: "Category and main category names must be between 1 and 100 characters.",
    });
    return;
  }

  const baseSlug = `${mainCategory}-${name}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const slug = (baseSlug || `category-${randomUUID()}`).slice(0, 100);

  try {
    const id = await createCategory({ name, slug, mainCategory });
    res.status(201).json({
      success: true,
      message: "Category created.",
      data: { id, name, slug, mainCategory },
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    ) {
      res.status(409).json({
        success: false,
        message: "A sub-category with this name already exists under this main category.",
      });
      return;
    }

    console.error("Failed to create category:", error);
    res.status(500).json({
      success: false,
      message: "Could not create category.",
    });
  }
};