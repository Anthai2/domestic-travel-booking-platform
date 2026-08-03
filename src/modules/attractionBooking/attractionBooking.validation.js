import Joi from "joi";

export const createAttractionBookingSchema = Joi.object({
  attractionId: Joi.string().required(),
  useDate: Joi.date().required(),
  quantity: Joi.number().integer().min(1).required(),
  note: Joi.string().allow("", null).optional(),
});

export const updateAttractionBookingStatusSchema = Joi.object({
  bookingStatus: Joi.string()
    .valid("confirmed", "completed", "cancelled")
    .required(),
});
