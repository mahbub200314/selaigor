import { Router } from "express";
import {
  deleteUser,
  getUsers,
  updateUserRole,
} from "../controllers/adminUserController";
import {
  getAdminProfileData,
  updateManagerCredentials,
  updateManagerPermissions,
  uploadWebsiteLogo,
} from "../controllers/adminProfileController";
import { authenticateToken, requireRole } from "../middleware/authMiddleware";
import { parseLogoUpload } from "../middleware/logoUpload";
import {
  listNewsletterSubscribers,
  removeNewsletterSubscriber,
} from "../controllers/newsletterController";

const router = Router();

router.use(authenticateToken, requireRole("admin"));

// User management
router.get("/users", getUsers);
router.patch("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);
router.get("/newsletter-subscribers", listNewsletterSubscribers);
router.delete("/newsletter-subscribers/:id", removeNewsletterSubscriber);

// Admin Profile & Store Administration
router.get("/profile", getAdminProfileData);
router.patch("/manager-credentials", updateManagerCredentials);
router.patch("/manager-permissions", updateManagerPermissions);
router.post("/logo", parseLogoUpload, uploadWebsiteLogo);

export default router;
