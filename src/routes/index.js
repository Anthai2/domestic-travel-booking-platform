import express from "express";
import authRoutes from "./auth.route.js";
import userRoutes from "./user.route.js";
import accommodationRoutes from "./accommodation.route.js";

const router = express.Router();

router.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/accommodations", accommodationRoutes);

export default router;
