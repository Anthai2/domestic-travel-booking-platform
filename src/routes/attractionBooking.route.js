import express from "express";
import validate from "../middlewares/validate.middleware.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { allowRoles } from "../middlewares/role.middleware.js";
import {
  createAttractionBookingSchema,
  updateAttractionBookingStatusSchema,
} from "../modules/attractionBooking/attractionBooking.validation.js";
import {
  createAttractionBookingHandler,
  getMyAttractionBookingsHandler,
  getAttractionBookingByIdHandler,
  cancelAttractionBookingHandler,
  updateAttractionBookingStatusHandler,
} from "../modules/attractionBooking/attractionBooking.controller.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  validate(createAttractionBookingSchema),
  createAttractionBookingHandler,
);
router.get("/my-bookings", authMiddleware, getMyAttractionBookingsHandler);
router.get("/:id", authMiddleware, getAttractionBookingByIdHandler);
router.patch("/:id/cancel", authMiddleware, cancelAttractionBookingHandler);
router.patch(
  "/:id/status",
  authMiddleware,
  allowRoles("admin", "provider"),
  validate(updateAttractionBookingStatusSchema),
  updateAttractionBookingStatusHandler,
);

export default router;
