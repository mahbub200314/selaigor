import { Router } from "express";
import {
  getHowItWorks,
  saveHowItWorks,
} from "../controllers/howItWorksController";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";

const router = Router();

router.get("/", getHowItWorks);
router.put(
  "/admin",
  authenticateToken,
  requireRole("admin", "manager"),
  saveHowItWorks,
);

export default router;
