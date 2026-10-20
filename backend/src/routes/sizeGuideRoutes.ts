import { Router } from "express";
import {
  getSizeGuide,
  saveSizeGuide,
} from "../controllers/sizeGuideController";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";

const router = Router();

router.get("/", getSizeGuide);
router.put(
  "/admin",
  authenticateToken,
  requireRole("admin", "manager"),
  saveSizeGuide,
);

export default router;
