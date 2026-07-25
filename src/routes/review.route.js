import express from "express";
import validate from "../middlewares/validate.middleware.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import {
  createReviewSchema,
  updateReviewSchema,
} from "../modules/review/review.validation.js";
import {
  createReviewHandler,
  getReviewsHandler,
  updateReviewHandler,
  deleteReviewHandler,
} from "../modules/review/review.controller.js";

const router = express.Router();

router.get("/", getReviewsHandler);
router.post(
  "/",
  authMiddleware,
  validate(createReviewSchema),
  createReviewHandler,
);
router.patch(
  "/:id",
  authMiddleware,
  validate(updateReviewSchema),
  updateReviewHandler,
);
router.delete("/:id", authMiddleware, deleteReviewHandler);

export default router;
