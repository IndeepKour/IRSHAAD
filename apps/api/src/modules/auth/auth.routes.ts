import { Router } from "express";
import rateLimit from "express-rate-limit";
import { signup, login } from "./auth.controller.js";
import { validate } from "../../middlewares/validate.js";
import { loginSchema, signupSchema } from "../../validators/auth.js";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many attempts, please try again later",
  },
});

router.post("/signup", authLimiter, validate(signupSchema), signup);
router.post("/login", authLimiter, validate(loginSchema), login);

export default router;