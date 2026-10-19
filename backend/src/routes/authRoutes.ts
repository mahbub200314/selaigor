
import { Router } from "express";
import { forgotPassword, getProfile, login, register, resetPassword, updateProfile } from "../controllers/authController";
import { authenticateToken } from "../middleware/authMiddleware";
import { parseProfilePhoto } from "../middleware/profilePhotoUpload";

const router = Router();

router.post("/signup", register);
router.post('/login', login);
router.get('/profile', authenticateToken, getProfile)
router.patch('/profile', authenticateToken, parseProfilePhoto, updateProfile)

// password reset password
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
export default router;
