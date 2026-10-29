import { Router } from "express";
import { listDeliveryAreas, saveDeliveryArea } from "../controllers/deliveryAreaController";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";

const router = Router();

router.get("/", listDeliveryAreas);
router.get("/admin", authenticateToken, requireRole("admin", "manager"), listDeliveryAreas);
router.patch("/:id", authenticateToken, requireRole("admin", "manager"), saveDeliveryArea);

export default router;
