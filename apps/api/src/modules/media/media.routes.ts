import { Router } from "express";
import { authMiddleware } from "../../middlewares/authMiddleware.js";
import { uploadMedia } from "./media.controller.js";

const router = Router();

router.post("/upload", authMiddleware, uploadMedia);

export default router;
