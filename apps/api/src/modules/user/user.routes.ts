import { Router } from "express";
import {
  getMe,
  getUserProfile,
  getUserPosts,
  updateProfile,
  getTopArtists,
  searchUsers,
} from "./user.controller.js";
import {
  authMiddleware,
  optionalAuthMiddleware,
} from "../../middlewares/authMiddleware.js";
import { validate } from "../../middlewares/validate.js";
import { updateProfileSchema } from "../../validators/user.js";

const router = Router();

// Static routes MUST be registered before the dynamic "/:username" route
// so Express does not capture them as usernames.

// Search users by query
router.get("/search", searchUsers);

// Top artists by total likes
router.get("/top-artists", getTopArtists);

// Logged-in user's own profile
router.get("/me", authMiddleware, getMe);

// Update logged-in user's profile
router.put("/profile", authMiddleware, validate(updateProfileSchema), updateProfile);

// Public user profile
router.get("/:username", getUserProfile);

// Public user's posts
router.get("/:username/posts", optionalAuthMiddleware, getUserPosts);

export default router;