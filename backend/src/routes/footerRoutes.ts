import { Router } from "express";
import { getFooter, saveFooter } from "../controllers/footerController";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";

const router = Router();

router.get("/", getFooter);
router.put("/admin", authenticateToken, requireRole("admin"), saveFooter);

export default router;
