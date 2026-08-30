import { Router } from "express";
import userRoutes from "../modules/user/user.routes.js";
import authRoutes from "../modules/auth/auth.routes.js";
import postRoutes from "../modules/post/post.routes.js";
import likeRoutes from "../modules/like/like.routes.js";
import commentRoutes from "../modules/comment/comment.routes.js";
import searchRoutes from "../modules/search/search.routes.js";
const router = Router();

router.use("/auth", authRoutes);
router.use("/posts", postRoutes);
router.use("/likes", likeRoutes);
router.use("/comments", commentRoutes);
router.use("/search", searchRoutes);
router.use("/users", userRoutes);
export default router;