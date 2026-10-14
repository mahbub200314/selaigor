import { Request, Response } from "express";
import { getAllProducts, getFlashSaleProducts,
   getNewArrivalProducts, getProductById, getProductBySlug,
   getProductsByCategories }
    from "../models/productModel";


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