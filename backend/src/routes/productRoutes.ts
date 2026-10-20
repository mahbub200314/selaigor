import { Router } from "express";
import { getProducts , getProduct, 
    getProductBySlugController,
    getMotherChildMatchingProductsController,
    getProductsByCategoryController,
     getFlashSaleProductsController,
     getNewArrivalProductsController,
      getTopSellingProductsController,
      submitMeasurementSelection,
      uploadMeasurementReferencePhoto}
      from "../controllers/productController";
import { parseMeasurementPhoto } from "../middleware/measurementPhotoUpload";


const router = Router();

router.get('/', getProducts);
router.get('/mother-child-matching', getMotherChildMatchingProductsController);
router.get('/category/:slug', getProductsByCategoryController);
router.get('/flash-sale', getFlashSaleProductsController);
router.get('/new-arrivals' , getNewArrivalProductsController)
router.get('/top-selling/:mainCategory', getTopSellingProductsController);
router.get('/slug/:slug', getProductBySlugController);
router.post('/measurement-reference-photo', parseMeasurementPhoto, uploadMeasurementReferencePhoto);
router.post('/:id/measurement', submitMeasurementSelection);
router.get('/:id', getProduct);


export default router
