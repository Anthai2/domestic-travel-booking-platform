import {
  createReview,
  getReviews,
  updateReview,
  deleteReview,
} from "./review.service.js";
import { sendSuccess } from "../../utils/response.js";

export const createReviewHandler = async (req, res, next) => {
  try {
    const review = await createReview(req.body, req.user);

    return sendSuccess(res, {
      status: 201,
      message: "Create review successfully",
      data: { review },
    });
  } catch (error) {
    next(error);
  }
};

export const getReviewsHandler = async (req, res, next) => {
  try {
    const result = await getReviews(req.query);

    return sendSuccess(res, {
      status: 200,
      message: "Get reviews successfully",
      data: { items: result.items },
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const updateReviewHandler = async (req, res, next) => {
  try {
    const review = await updateReview(req.params.id, req.body, req.user);

    return sendSuccess(res, {
      status: 200,
      message: "Update review successfully",
      data: { review },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteReviewHandler = async (req, res, next) => {
  try {
    await deleteReview(req.params.id, req.user);

    return sendSuccess(res, {
      status: 200,
      message: "Delete review successfully",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
