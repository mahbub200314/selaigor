
import { Router } from "express";
import { getProfile, login, register } from "../controllers/authController";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();

router.post("/signup", register);
router.post('/login', login);
router.get('/profile', authenticateToken, getProfile)

export default router;
