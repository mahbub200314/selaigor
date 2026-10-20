import { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getAllProducts, getFlashSaleProducts,
   getMotherChildMatchingProducts, getNewArrivalProducts, getProductById, getProductBySlug,
   getProductsByCategories, getTopSellingProducts }
    from "../models/productModel";
import { createMeasurementSubmission } from "../models/measurementModel";

export const uploadMeasurementReferencePhoto = async (
  req: Request,
  res: Response,
) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({
      success: false,
      message: "Please choose a JPG, PNG, or WebP photo to upload.",
    });
  }

  const isJpeg =
    file.mimetype === "image/jpeg" &&
    file.buffer[0] === 0xff &&
    file.buffer[1] === 0xd8 &&
    file.buffer[2] === 0xff;
  const isPng =
    file.mimetype === "image/png" &&
    file.buffer.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    );
  const isWebp =
    file.mimetype === "image/webp" &&
    file.buffer.toString("ascii", 0, 4) === "RIFF" &&
    file.buffer.toString("ascii", 8, 12) === "WEBP";

  if (!isJpeg && !isPng && !isWebp) {
    return res.status(400).json({
      success: false,
      message: "The selected file is not a valid JPG, PNG, or WebP image.",
    });
  }

  const extension =
    file.mimetype === "image/jpeg"
      ? "jpg"
      : file.mimetype === "image/png"
        ? "png"
        : "webp";
  const filename = `${randomUUID()}.${extension}`;
  const uploadDirectory = path.join(
    __dirname,
    "../../public/uploads/measurement-references",
  );

  try {
    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(path.join(uploadDirectory, filename), file.buffer, {
      flag: "wx",
    });

    return res.status(201).json({
      success: true,
      data: {
        url: `/uploads/measurement-references/${filename}`,
      },
    });
  } catch (error) {
    console.error("Failed to store measurement reference photo:", error);
    return res.status(500).json({
      success: false,
      message: "The reference photo could not be saved. Please try again.",
    });
  }
};


// get all product....
export const getProducts = async (req: Request, res:Response)=>{
    try{
        const products = await getAllProducts();

        res.status(200).json({

            succes: true,
            data: products
        });
    }catch(error){
        console.error(error);

        res.status(500).json({
            succes: false,
            message: "failed to fetch products"
        })
    }
}

export const getMotherChildMatchingProductsController = async (
  req: Request,
  res: Response,
) => {
  try {
    const products = await getMotherChildMatchingProducts();
    return res.status(200).json({ success: true, data: products });
  } catch (error) {
    console.error("Failed to fetch mother-child matching products:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch mother-child matching products.",
    });
  }
};

export const getTopSellingProductsController = async (
  req: Request<{ mainCategory: string }>,
  res: Response,
) => {
  const { mainCategory } = req.params;
  if (mainCategory !== "women" && mainCategory !== "kids") {
    return res.status(400).json({
      success: false,
      message: "Main category must be 'women' or 'kids'.",
    });
  }

  try {
    const products = await getTopSellingProducts(mainCategory);
    return res.status(200).json({ success: true, data: products });
  } catch (error) {
    console.error("Failed to fetch top-selling products:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch top-selling products.",
    });
  }
};



// get product by id
export const getProduct = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID"
      });
    }

    const product = await getProductById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch product"
    });
  }
};

export const getProductBySlugController = async (
  req: Request<{ slug: string }>,
  res: Response
) => {
  try {
    const product = await getProductBySlug(req.params.slug);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
    });
  }
};

export const submitMeasurementSelection = async (req: Request<{ id: string }>, res: Response) => {
  const productId = Number(req.params.id);
  const body = req.body ?? {};
  if (!Number.isInteger(productId) || !["standard", "custom"].includes(body.selectionType) || body.confirmed !== true) {
    return res.status(400).json({ success: false, message: "A confirmed standard or custom size selection is required." });
  }
  if (body.unit !== undefined && !["in", "cm"].includes(body.unit)) {
    return res.status(400).json({ success: false, message: "Unit must be 'in' or 'cm'." });
  }

  try {
    const result = await createMeasurementSubmission({
      productId,
      customerReference: typeof body.customerReference === "string" ? body.customerReference : undefined,
      selectionType: body.selectionType,
      standardSize: typeof body.standardSize === "string" ? body.standardSize : undefined,
      unit: body.unit,
      measurements: body.measurements,
      referencePhotoUrl: typeof body.referencePhotoUrl === "string" ? body.referencePhotoUrl : undefined,
    });
    if ("error" in result) {
      const status = result.error === "PRODUCT_NOT_FOUND" ? 404 : 422;
      return res.status(status).json({ success: false, code: result.error, missingFields: result.error === "MISSING_MEASUREMENTS" ? result.fields : undefined });
    }
    return res.status(201).json({ success: true, data: { measurementSelectionId: result.id } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Failed to save size selection." });
  }
};


export const getProductsByCategoryController = async (
  req: Request<{slug:string}>,
  res: Response
) => {
  try {
    const { slug } = req.params;

    const products = await getProductsByCategories(slug);

    res.status(200).json({
      success: true,
      data: products
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch products by category"
    });
  }
};

// get flashSale product ...
export const getFlashSaleProductsController = async (
  req: Request,
  res: Response
) => {
  try {
    const products = await getFlashSaleProducts();

    res.status(200).json({
      success: true,
      data: products
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch flash sale products"
    });
  }
};


// get new arrival....
export const getNewArrivalProductsController = async (
  req: Request,
  res: Response
) => {
  try {
    const products = await getNewArrivalProducts();

    res.status(200).json({
      success: true,
      data: products
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch new arrival products"
    });
  }
};
