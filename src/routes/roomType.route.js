import express from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { allowRoles } from "../middlewares/role.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  createRoomTypeSchema,
  updateRoomTypeSchema,
} from "../modules/roomType/roomType.validation.js";
import {
  createRoomTypeHandler,
  getRoomTypesHandler,
  getRoomTypeByIdHandler,
  updateRoomTypeHandler,
  deleteRoomTypeHandler,
} from "../modules/roomType/roomType.controller.js";

const router = express.Router();

router.get("/", getRoomTypesHandler);
router.get("/:id", getRoomTypeByIdHandler);

router.post(
  "/",
  authMiddleware,
  allowRoles("provider", "admin"),
  validate(createRoomTypeSchema),
  createRoomTypeHandler,
);

router.patch(
  "/:id",
  authMiddleware,
  allowRoles("provider", "admin"),
  validate(updateRoomTypeSchema),
  updateRoomTypeHandler,
);

router.delete(
  "/:id",
  authMiddleware,
  allowRoles("provider", "admin"),
  deleteRoomTypeHandler,
);

export default router;
