import { Router } from "express";
import {
  createCategoryForAdmin,
  deleteCategoryForAdmin,
  deleteMainCategoryForAdmin,
  getCategories,
} from "../controllers/categorieController";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";

const router = Router();

router.get("/", getCategories);
router.post(
  "/",
  authenticateToken,
  requireRole("admin", "manager"),
  createCategoryForAdmin
);
router.delete(
  "/main/:mainCategory",
  authenticateToken,
  requireRole("admin", "manager"),
  deleteMainCategoryForAdmin
);
router.delete(
  "/:id",
  authenticateToken,
  requireRole("admin", "manager"),
  deleteCategoryForAdmin
);

export default router;
