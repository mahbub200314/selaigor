import { Router } from "express";
import { getCategories } from "../controllers/categorieController";


const router = Router();

router.get("/", getCategories);

export default router;