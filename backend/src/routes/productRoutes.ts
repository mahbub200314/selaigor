import { Router } from "express";
import { getProducts , getProduct, 
    getProductsByCategoryController,
     getFlashSaleProductsController,
     getNewArrivalProductsController}
      from "../controllers/productController";


const router = Router();

router.get('/', getProducts);
router.get('/category/:slug', getProductsByCategoryController);
router.get('/flash-sale', getFlashSaleProductsController);
router.get('/new-arrivals' , getNewArrivalProductsController)
router.get('/:id', getProduct);


export default router