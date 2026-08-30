import { Router } from "express";
import { searchPosts } from "../search/search.controller.js";

const router = Router();

router.get("/", searchPosts);

export default router;