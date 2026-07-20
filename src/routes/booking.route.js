import express from "express";
import validate from "../middlewares/validate.middleware.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { createBookingSchema } from "../modules/booking/booking.validation.js";
import {
  createBookingHandler,
  getMyBookingsHandler,
  getBookingByIdHandler,
  cancelBookingHandler,
} from "../modules/booking/booking.controller.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  validate(createBookingSchema),
  createBookingHandler,
);
router.get("/my-bookings", authMiddleware, getMyBookingsHandler);
router.get("/:id", authMiddleware, getBookingByIdHandler);
router.patch("/:id/cancel", authMiddleware, cancelBookingHandler);

export default router;
