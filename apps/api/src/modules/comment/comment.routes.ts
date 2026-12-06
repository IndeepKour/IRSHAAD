import { Router } from "express";
import { authMiddleware } from "../../middlewares/authMiddleware.js";
import {
  createComment,
  getComments,
  deleteComment,
} from "./comment.controller.js";
import { validate } from "../../middlewares/validate.js";
import { createCommentSchema } from "../../validators/comment.js";

const router = Router();

router.post("/:postId", authMiddleware, validate(createCommentSchema), createComment);
router.get("/:postId", getComments);
router.delete("/:id", authMiddleware, deleteComment);

export default router;