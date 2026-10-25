
import { Router } from "express";
import {
  createHeroSlideForAdmin,
  deleteHeroSlideForAdmin,
  getAdminHeroSlides,
  getHeroSlides,
  updateHeroSlideForAdmin,
} from "../controllers/heroController";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";

const router = Router();

router.get("/admin", authenticateToken, requireRole("admin"), getAdminHeroSlides);
router.post("/", authenticateToken, requireRole("admin"), createHeroSlideForAdmin);
router.patch("/:id", authenticateToken, requireRole("admin"), updateHeroSlideForAdmin);
router.delete("/:id", authenticateToken, requireRole("admin"), deleteHeroSlideForAdmin);
router.get("/", getHeroSlides);

export default router;