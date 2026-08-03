import express from "express";
import authRoutes from "./auth.route.js";
import userRoutes from "./user.route.js";
import accommodationRoutes from "./accommodation.route.js";
import uploadRoutes from "./upload.route.js";
import bookingRoutes from "./booking.route.js";
import roomTypeRoutes from "./roomType.route.js";
import attractionRoutes from "./attraction.route.js";
import attractionBookingRoutes from "./attractionBooking.route.js";
import reviewRoutes from "./review.route.js";
import dashboardRoutes from "./dashboard.route.js";
const router = express.Router();

router.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/accommodations", accommodationRoutes);
router.use("/uploads", uploadRoutes);
router.use("/bookings", bookingRoutes);
router.use("/room-types", roomTypeRoutes);
router.use("/attractions", attractionRoutes);
router.use("/attraction-bookings", attractionBookingRoutes);
router.use("/reviews", reviewRoutes);
router.use("/dashboard", dashboardRoutes);

export default router;
