import { Router } from "express";
import {
  createPost,
  getAllPosts,
  getPostById,
  deletePost,
  updatePost,
} from "./post.controller.js";
import {
  authMiddleware,
  optionalAuthMiddleware,
} from "../../middlewares/authMiddleware.js";
import { validate } from "../../middlewares/validate.js";
import { createPostSchema, updatePostSchema } from "../../validators/post.js";

const router = Router();

router.get("/", optionalAuthMiddleware, getAllPosts);
router.get("/:id", optionalAuthMiddleware, getPostById);
router.post("/", authMiddleware, validate(createPostSchema), createPost);
router.put("/:id", authMiddleware, validate(updatePostSchema), updatePost);
router.delete("/:id", authMiddleware, deletePost);

export default router;