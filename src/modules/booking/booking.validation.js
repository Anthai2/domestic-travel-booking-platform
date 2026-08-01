import Joi from "joi";

export const createBookingSchema = Joi.object({
  roomTypeId: Joi.string().required(),
  checkIn: Joi.date().required(),
  checkOut: Joi.date().required(),
  guests: Joi.number().integer().min(1).required(),
  note: Joi.string().allow("", null).optional(),
});

export const updateBookingStatusSchema = Joi.object({
  bookingStatus: Joi.string()
    .valid("confirmed", "completed", "cancelled")
    .required(),
});
