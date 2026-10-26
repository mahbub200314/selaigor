import { Router } from "express";
import { getPublicSettings } from "../controllers/adminProfileController";

const router = Router();

router.get("/", getPublicSettings);

export default router;

