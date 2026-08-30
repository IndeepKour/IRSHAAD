import { Router } from "express";
import { createPost,getAllPosts,getPostById,deletePost,updatePost } from "./post.controller.js";
import { authMiddleware } from "../../middlewares/authMiddleware.js";

const router = Router();
router.get("/", getAllPosts);
router.get("/:id", getPostById);
router.post("/", authMiddleware, createPost);
router.put("/:id", authMiddleware, updatePost);
router.delete("/:id", authMiddleware, deletePost);
export default router;