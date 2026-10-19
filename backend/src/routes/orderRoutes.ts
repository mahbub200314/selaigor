import { Router } from "express";
import {
  getMyOrders,
  getOrdersForAdmin,
  getPaymentInstructions,
  placeOrder,
  reviewOrder,
} from "../controllers/orderController";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";

const router = Router();

router.get("/payment-instructions", getPaymentInstructions);
router.post("/", authenticateToken, requireRole("customer"), placeOrder);
router.get("/my", authenticateToken, requireRole("customer"), getMyOrders);
router.get(
  "/admin",
  authenticateToken,
  requireRole("admin", "manager"),
  getOrdersForAdmin,
);
router.patch(
  "/admin/:id",
  authenticateToken,
  requireRole("admin", "manager"),
  reviewOrder,
);

export default router;
