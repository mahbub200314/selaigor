import { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createProduct, deleteProduct, getAllProducts, getFlashSaleProducts, getMeasurementProfiles,
   getMotherChildMatchingProducts, getNewArrivalProducts, getProductById, getProductBySlug,
   getProductsByCategories, getTopSellingProducts, updateProduct, type ProductEditorInput }
    from "../models/productModel";
import { createMeasurementSubmission } from "../models/measurementModel";

function makeSlug(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function isGarmentType(value: unknown): value is ProductEditorInput["garmentType"] {
  return value === "top" || value === "bottom" || value === "one_piece" || value === "set" || value === "other";
}

function isValidFlashSaleDateTime(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) return false;
  const [year, month, day, hour, minute] = match.slice(1).map(Number);
  if (year < 1000 || month < 1 || month > 12 || hour > 23 || minute > 59) return false;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return day >= 1 && day <= daysInMonth;
}

function parseProductEditorInput(body: unknown): ProductEditorInput | null {
  const source = body as Record<string, unknown> | null;
  if (!source || typeof source !== "object") return null;
  const title = typeof source.title === "string" ? source.title.trim() : "";
  const requestedSlug = typeof source.slug === "string" ? source.slug : title;
  const slug = makeSlug(requestedSlug);
  const categoryId = Number(source.categoryId);
  const price = Number(source.price);
  const stock = Number(source.stock);
  const description = typeof source.description === "string" ? source.description.trim() || null : null;
  const fabricInformation = typeof source.fabricInformation === "string" ? source.fabricInformation.trim() || null : null;
  const deliveryInformation = typeof source.deliveryInformation === "string" ? source.deliveryInformation.trim() || null : null;
  const garmentType = source.garmentType;
  const images = Array.isArray(source.images) ? source.images.filter((value): value is string => typeof value === "string" && /^https?:\/\/\S+|^\/\S+/.test(value) && value.length <= 1000).map((value) => value.trim()) : [];
  const colors = Array.isArray(source.colors) ? source.colors.flatMap((value) => {
    if (!value || typeof value !== "object") return [];
    const color = value as { name?: unknown; code?: unknown };
    return typeof color.name === "string" && typeof color.code === "string" && color.name.trim() && color.name.length <= 100 && color.code.trim().length <= 20
      ? [{ name: color.name.trim(), code: color.code.trim() }]
      : [];
  }) : [];
  const standardSizes = Array.isArray(source.standardSizes) ? [...new Set(source.standardSizes.filter((value): value is string => typeof value === "string").map((value) => value.trim()).filter((value) => value.length > 0 && value.length <= 50))] : [];
  const supportsCustomMeasurement = source.supportsCustomMeasurement === true;
  const rawProfileId = source.measurementProfileId;
  const measurementProfileId = rawProfileId === null || rawProfileId === "" || rawProfileId === undefined ? null : Number(rawProfileId);
  let flashSale: ProductEditorInput["flashSale"];
  if ("flashSale" in source) {
    if (source.flashSale === null) {
      flashSale = null;
    } else if (source.flashSale && typeof source.flashSale === "object") {
      const sale = source.flashSale as Record<string, unknown>;
      const salePrice = Number(sale.salePrice);
      const startTime = typeof sale.startTime === "string" ? sale.startTime : "";
      const endTime = typeof sale.endTime === "string" ? sale.endTime : "";
      if (
        !Number.isFinite(salePrice) ||
        salePrice <= 0 ||
        salePrice >= price ||
        !isValidFlashSaleDateTime(startTime) ||
        !isValidFlashSaleDateTime(endTime) ||
        !Number.isFinite(Date.parse(startTime)) ||
        !Number.isFinite(Date.parse(endTime)) ||
        Date.parse(startTime) >= Date.parse(endTime)
      ) {
        return null;
      }
      flashSale = { salePrice, startTime, endTime };
    } else {
      return null;
    }
  }
  if (!Number.isInteger(categoryId) || categoryId < 1 || title.length < 2 || title.length > 200 || !slug || slug.length > 200 || !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0 || images.length > 10 || colors.length > 20 || standardSizes.length > 30 || (measurementProfileId !== null && (!Number.isInteger(measurementProfileId) || measurementProfileId < 1)) || (supportsCustomMeasurement && measurementProfileId === null) || !isGarmentType(garmentType) || (fabricInformation !== null && fabricInformation.length > 2000) || (deliveryInformation !== null && deliveryInformation.length > 2000)) return null;
  return { categoryId, title, slug, description, fabricInformation, deliveryInformation, garmentType, price, stock, images, colors, standardSizes, supportsCustomMeasurement, measurementProfileId: supportsCustomMeasurement ? measurementProfileId : null, ...(flashSale !== undefined ? { flashSale } : {}) };
}

export async function getMeasurementProfilesForAdmin(_req: Request, res: Response): Promise<void> {
  try {
    res.status(200).json({ success: true, data: await getMeasurementProfiles() });
  } catch (error) {
    console.error("Failed to load measurement profiles:", error);
    res.status(500).json({ success: false, message: "Could not load measurement profiles." });
  }
}

export async function uploadProductImagesForAdmin(req: Request, res: Response): Promise<void> {
  const files = req.files;
  if (!Array.isArray(files) || files.length === 0) {
    res.status(400).json({ success: false, message: "Choose at least one JPG, PNG, or WebP image." });
    return;
  }

  const images = files.map((file) => {
    const isJpeg = file.mimetype === "image/jpeg"
      && file.buffer[0] === 0xff
      && file.buffer[1] === 0xd8
      && file.buffer[2] === 0xff;
    const isPng = file.mimetype === "image/png"
      && file.buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const isWebp = file.mimetype === "image/webp"
      && file.buffer.toString("ascii", 0, 4) === "RIFF"
      && file.buffer.toString("ascii", 8, 12) === "WEBP";

    if (!isJpeg && !isPng && !isWebp) return null;

    const extension = isJpeg ? "jpg" : isPng ? "png" : "webp";
    return { filename: `${randomUUID()}.${extension}`, buffer: file.buffer };
  });

  if (images.some((image) => image === null)) {
    res.status(400).json({ success: false, message: "A selected file is not a valid JPG, PNG, or WebP image." });
    return;
  }

  const uploadDirectory = path.join(__dirname, "../../public/uploads/products");
  const savedPaths: string[] = [];

  try {
    await mkdir(uploadDirectory, { recursive: true });
    for (const image of images) {
      if (!image) continue;
      await writeFile(path.join(uploadDirectory, image.filename), image.buffer, { flag: "wx" });
      savedPaths.push(`/uploads/products/${image.filename}`);
    }
    res.status(201).json({ success: true, message: "Product images uploaded.", data: { images: savedPaths } });
  } catch (error) {
    console.error("Failed to store product images:", error);
    res.status(500).json({ success: false, message: "Product images could not be saved. Please try again." });
  }
}

export async function createProductForAdmin(req: Request, res: Response): Promise<void> {
  const input = parseProductEditorInput(req.body);
  if (!input) {
    res.status(400).json({ success: false, message: "Invalid product data. Provide categoryId, title, price, stock and optional image URLs/colors." });
    return;
  }
  try {
    const id = await createProduct(input);
    res.status(201).json({ success: true, message: "Product created.", data: { id } });
  } catch (error) {
    console.error("Failed to create product:", error);
    res.status(409).json({ success: false, message: "Could not create product. The slug must be unique and category must exist." });
  }
}

export async function updateProductForAdmin(req: Request, res: Response): Promise<void> {
  const productId = Number(req.params.id);
  const input = parseProductEditorInput(req.body);
  if (!Number.isInteger(productId) || productId < 1 || !input) {
    res.status(400).json({ success: false, message: "Invalid product ID or product data." });
    return;
  }
  try {
    if (!await updateProduct(productId, input)) {
      res.status(404).json({ success: false, message: "Product not found." });
      return;
    }
    res.status(200).json({ success: true, message: "Product updated." });
  } catch (error) {
    console.error("Failed to update product:", error);
    res.status(409).json({ success: false, message: "Could not update product. The slug must be unique and category must exist." });
  }
}

export async function deleteProductForAdmin(req: Request, res: Response): Promise<void> {
  const productId = Number(req.params.id);
  if (!Number.isInteger(productId) || productId < 1) {
    res.status(400).json({ success: false, message: "Invalid product ID." });
    return;
  }
  try {
    if (!await deleteProduct(productId)) {
      res.status(404).json({ success: false, message: "Product not found." });
      return;
    }
    res.status(200).json({ success: true, message: "Product deleted." });
  } catch (error) {
    console.error("Failed to delete product:", error);
    res.status(409).json({ success: false, message: "This product cannot be deleted because it is used by an order." });
  }
}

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
  req: Request<{ mainCategory?: string }>,
  res: Response,
) => {
  const { mainCategory } = req.params;
  if (
    mainCategory !== undefined &&
    mainCategory !== "women" &&
    mainCategory !== "kids"
  ) {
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
