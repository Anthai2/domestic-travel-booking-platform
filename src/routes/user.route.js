import express from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { allowRoles } from "../middlewares/role.middleware.js";
import { sendSuccess } from "../utils/response.js";

const router = express.Router();

// Chỉ admin mới được xem danh sách users
router.get("/", authMiddleware, allowRoles("admin"), (req, res) => {
  return sendSuccess(res, {
    status: 200,
    message: "Get users successfully",
    data: {
      items: [],
    },
    meta: {
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
    },
  });
});

// User tự xem profile của mình
router.get("/profile", authMiddleware, (req, res) => {
  return sendSuccess(res, {
    status: 200,
    message: "Get profile successfully",
    data: {
      user: req.user,
    },
  });
});

export default router;
