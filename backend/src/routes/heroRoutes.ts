
import { Router } from "express";
import { getHeroSlides } from "../controllers/heroController";

const router = Router();

router.get("/", getHeroSlides);

export default router;