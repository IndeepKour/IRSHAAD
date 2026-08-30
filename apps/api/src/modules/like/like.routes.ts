import { authMiddleware } from "../../middlewares/authMiddleware.js";
import { Router } from "express";
import {
  likePost,
  unlikePost,
} from "./like.controller.js";

const router = Router();

router.post("/:id", authMiddleware, likePost);
router.delete("/:id", authMiddleware, unlikePost);

export default router;