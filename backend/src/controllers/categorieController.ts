import { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import {
  createCategory,
  deleteCategoryById,
  deleteMainCategoryByName,
  getAllCategories,
} from "../models/categoryModel";

export const getCategories = async (
  req: Request,
  res: Response
) => {
  try {
    const categories = await getAllCategories();

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
    });
  }
};

export const createCategoryForAdmin = async (
  req: Request,
  res: Response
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
      message:
        "Category and main category names must be between 1 and 100 characters.",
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
        message:
          "A sub-category with this name already exists under this main category.",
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

/**
 * Controller to delete a sub-category by ID
 */
export const deleteCategoryForAdmin = async (
  req: Request,
  res: Response
): Promise<void> => {
  const id = Number(req.params.id);
  const force = req.query.force === "true";

  if (!id || Number.isNaN(id) || id <= 0) {
    res.status(400).json({
      success: false,
      message: "Invalid category ID.",
    });
    return;
  }

  try {
    const result = await deleteCategoryById(id, force);

    if (!result.success) {
      res.status(409).json({
        success: false,
        productCount: result.productCount,
        message:
          result.message ||
          `Cannot delete category because ${result.productCount} products are linked to it.`,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Sub-category deleted successfully.",
      data: { id },
    });
  } catch (error) {
    console.error("Failed to delete category:", error);
    res.status(500).json({
      success: false,
      message: "Could not delete category.",
    });
  }
};

/**
 * Controller to delete a main category and its sub-categories
 */
export const deleteMainCategoryForAdmin = async (
  req: Request,
  res: Response
): Promise<void> => {
  const mainCategory = typeof req.params.mainCategory === "string" ? req.params.mainCategory.trim() : "";
  const force = req.query.force === "true";

  if (!mainCategory) {
    res.status(400).json({
      success: false,
      message: "Main category name is required.",
    });
    return;
  }

  try {
    const result = await deleteMainCategoryByName(mainCategory, force);

    if (!result.success) {
      res.status(409).json({
        success: false,
        productCount: result.productCount,
        message:
          result.message ||
          `Cannot delete main category "${mainCategory}" because ${result.productCount} products exist under it.`,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: `Main category "${mainCategory}" deleted successfully.`,
      data: { mainCategory },
    });
  } catch (error) {
    console.error("Failed to delete main category:", error);
    res.status(500).json({
      success: false,
      message: "Could not delete main category.",
    });
  }
};
