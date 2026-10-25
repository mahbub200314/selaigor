import { Router } from "express";
import {
  createCategoryForAdmin,
  getCategories,
} from "../controllers/categorieController";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";


const router = Router();

router.get("/", getCategories);
router.post("/", authenticateToken, requireRole("admin", "manager"), createCategoryForAdmin);

export default router;