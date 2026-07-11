import express from "express";
import { register, login, me } from "../modules/auth/auth.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import {
  registerSchema,
  loginSchema,
} from "../modules/auth/auth.validation.js";
import validate from "../middlewares/validate.middleware.js";
const router = express.Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.get("/me", authMiddleware, me);

export default router;
