import { Router } from "express";
import {
  getMe,
  getUserProfile,
  getUserPosts,
  updateProfile,
} from "./user.controller.js";
import {authMiddleware} from "../../middlewares/authMiddleware.js";

const router = Router();

// Logged-in user's own profile
router.get("/me", authMiddleware, getMe);

// Update logged-in user's profile
router.put("/profile", authMiddleware, updateProfile);

// Public user profile
router.get("/:username", getUserProfile);

// Public user's posts
router.get("/:username/posts", getUserPosts);

export default router;