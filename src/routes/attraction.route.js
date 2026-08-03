import express from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { allowRoles } from "../middlewares/role.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import {
  createAttractionSchema,
  updateAttractionSchema,
} from "../modules/attraction/attraction.validation.js";
import {
  createAttractionHandler,
  getAttractionsHandler,
  getManagedAttractionsHandler,
  getAttractionByIdHandler,
  updateAttractionHandler,
  deleteAttractionHandler,
} from "../modules/attraction/attraction.controller.js";

const router = express.Router();

router.get("/", getAttractionsHandler);
router.get(
  "/my-attractions",
  authMiddleware,
  allowRoles("provider", "admin"),
  getManagedAttractionsHandler,
);
router.get("/:id", getAttractionByIdHandler);

router.post(
  "/",
  authMiddleware,
  allowRoles("provider", "admin"),
  validate(createAttractionSchema),
  createAttractionHandler,
);

router.patch(
  "/:id",
  authMiddleware,
  allowRoles("provider", "admin"),
  validate(updateAttractionSchema),
  updateAttractionHandler,
);

router.delete(
  "/:id",
  authMiddleware,
  allowRoles("provider", "admin"),
  deleteAttractionHandler,
);

export default router;
