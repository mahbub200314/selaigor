import { Router } from "express";
import { deleteUser, getUsers, updateUserRole } from "../controllers/adminUserController";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";

const router = Router();

router.use(authenticateToken, requireRole("admin"));
router.get("/users", getUsers);
router.patch("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);

export default router;
