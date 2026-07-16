import express from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { allowRoles } from "../middlewares/role.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  getProfileHandler,
  updateProfileHandler,
  getUsersHandler,
  getUserByIdHandler,
  adminUpdateUserHandler,
  deleteUserHandler,
} from "../modules/user/user.controller.js";

import {
  updateProfileSchema,
  adminUpdateUserSchema,
} from "../modules/user/user.validation.js";

const router = express.Router();

// Xem thông tin cá nhân
router.get("/profile", authMiddleware, getProfileHandler);
router.patch(
  "/profile",
  authMiddleware,
  validate(updateProfileSchema),
  updateProfileHandler,
);

// Admin quản lý người dùng
router.get("/", authMiddleware, allowRoles("admin"), getUsersHandler);
router.get("/:id", authMiddleware, allowRoles("admin"), getUserByIdHandler);
router.patch(
  "/:id",
  authMiddleware,
  allowRoles("admin"),
  validate(adminUpdateUserSchema),
  adminUpdateUserHandler,
);
router.delete("/:id", authMiddleware, allowRoles("admin"), deleteUserHandler);

export default router;
