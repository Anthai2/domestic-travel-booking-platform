import express from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { allowRoles } from "../middlewares/role.middleware.js";
import { getDashboardSummaryHandler } from "../modules/dashboard/dashboard.controller.js";

const router = express.Router();

router.get(
  "/summary",
  authMiddleware,
  allowRoles("admin", "provider"),
  getDashboardSummaryHandler,
);

export default router;