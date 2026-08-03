import express from "express";
import {
  register,
  login,
  me,
  verifyEmailOtpHandler,
  resendEmailOtpHandler,
} from "../modules/auth/auth.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { allowRoles } from "../middlewares/role.middleware.js";
import {
  registerSchema,
  loginSchema,
  verifyEmailOtpSchema,
  resendEmailOtpSchema,
} from "../modules/auth/auth.validation.js";
import validate from "../middlewares/validate.middleware.js";

const router = express.Router();

router.post("/register", validate(registerSchema), register);
router.post(
  "/verify-email-otp",
  validate(verifyEmailOtpSchema),
  verifyEmailOtpHandler,
);
router.post(
  "/resend-email-otp",
  validate(resendEmailOtpSchema),
  resendEmailOtpHandler,
);
router.post("/login", validate(loginSchema), login);
router.get("/me", authMiddleware, me);

router.get("/admin", authMiddleware, allowRoles("admin"), (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome Admin",
  });
});

export default router;
