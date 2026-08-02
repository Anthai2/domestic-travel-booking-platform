import express from "express";
import {
  createAccommodationHandler,
  getAllAccommodationsHandler,
  getManagedAccommodationsHandler,
  getAccommodationByIdHandler,
  updateAccommodationHandler,
  deleteAccommodationHandler,
} from "../modules/accommodation/accommodation.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { allowRoles } from "../middlewares/role.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  createAccommodationSchema,
  updateAccommodationSchema,
} from "../modules/accommodation/accommodation.validation.js";

const router = express.Router();

// Public routes
router.get("/", getAllAccommodationsHandler);
router.get(
  "/my-accommodations",
  authMiddleware,
  allowRoles("provider", "admin"),
  getManagedAccommodationsHandler,
);
router.get("/:id", getAccommodationByIdHandler);

// Chỉ provider/admin mới CUD
router.post(
  "/",
  authMiddleware,
  allowRoles("provider", "admin"),
  validate(createAccommodationSchema),
  createAccommodationHandler,
);

router.patch(
  "/:id",
  authMiddleware,
  allowRoles("provider", "admin"),
  validate(updateAccommodationSchema),
  updateAccommodationHandler,
);

router.delete(
  "/:id",
  authMiddleware,
  allowRoles("provider", "admin"),
  deleteAccommodationHandler,
);

export default router;
