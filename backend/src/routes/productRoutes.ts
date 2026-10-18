import { Router } from "express";
import { getProducts , getProduct, 
    getProductBySlugController,
    getProductsByCategoryController,
     getFlashSaleProductsController,
     getNewArrivalProductsController,
     submitMeasurementSelection}
      from "../controllers/productController";


const router = Router();

router.get('/', getProducts);
router.get('/category/:slug', getProductsByCategoryController);
router.get('/flash-sale', getFlashSaleProductsController);
router.get('/new-arrivals' , getNewArrivalProductsController)
router.get('/slug/:slug', getProductBySlugController);
router.post('/:id/measurement', submitMeasurementSelection);
router.get('/:id', getProduct);


export default router
