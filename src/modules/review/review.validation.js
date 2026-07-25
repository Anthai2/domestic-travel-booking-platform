import Joi from "joi";

export const createReviewSchema = Joi.object({
  targetType: Joi.string().valid("accommodation", "attraction").required(),
  targetId: Joi.string().required(),
  bookingType: Joi.string().valid("room", "attraction").required(),
  bookingId: Joi.string().required(),
  rating: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().max(1000).allow("", null).optional(),
});

export const updateReviewSchema = Joi.object({
  rating: Joi.number().integer().min(1).max(5).optional(),
  comment: Joi.string().max(1000).allow("", null).optional(),
});
