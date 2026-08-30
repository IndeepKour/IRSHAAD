import { Router } from "express";
import { authMiddleware } from "../../middlewares/authMiddleware.js";
import { createComment, getComments,deleteComment } from "./comment.controller.js";

const router = Router();

router.post("/:postId", authMiddleware, createComment);
router.get("/:postId", getComments);
router.delete("/:id", authMiddleware, deleteComment);
export default router;