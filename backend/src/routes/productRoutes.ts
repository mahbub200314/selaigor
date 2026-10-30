import { Router } from "express";
import { getProducts , getProduct, 
    getProductBySlugController,
    getMotherChildMatchingProductsController,
    getProductsByCategoryController,
     getFlashSaleProductsController,
     getNewArrivalProductsController,
      getTopSellingProductsController,
      submitMeasurementSelection,
      uploadMeasurementReferencePhoto, getMeasurementProfilesForAdmin,
      uploadProductImagesForAdmin}
      from "../controllers/productController";
import { parseMeasurementPhoto } from "../middleware/measurementPhotoUpload";
import { parseProductImages } from "../middleware/productImageUpload";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";
import { createProductForAdmin, deleteProductForAdmin, updateProductForAdmin } from "../controllers/productController";


const router = Router();

router.get('/', getProducts);
router.get('/mother-child-matching', getMotherChildMatchingProductsController);
router.get('/category/:slug', getProductsByCategoryController);
router.get('/flash-sale', getFlashSaleProductsController);
router.get('/new-arrivals' , getNewArrivalProductsController)
router.get('/top-selling', getTopSellingProductsController);
router.get('/top-selling/:mainCategory', getTopSellingProductsController);
router.get('/measurement-profiles', authenticateToken, requireRole('admin', 'manager'), getMeasurementProfilesForAdmin);
router.post('/images', authenticateToken, requireRole('admin', 'manager'), parseProductImages, uploadProductImagesForAdmin);
router.post('/', authenticateToken, requireRole('admin', 'manager'), createProductForAdmin);
router.patch('/:id', authenticateToken, requireRole('admin', 'manager'), updateProductForAdmin);
router.delete('/:id', authenticateToken, requireRole('admin', 'manager'), deleteProductForAdmin);
router.get('/slug/:slug', getProductBySlugController);
router.post('/measurement-reference-photo', parseMeasurementPhoto, uploadMeasurementReferencePhoto);
router.post('/:id/measurement', submitMeasurementSelection);
router.get('/:id', getProduct);


export default router
