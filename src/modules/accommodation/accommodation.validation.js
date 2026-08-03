import Joi from "joi";

export const createAccommodationSchema = Joi.object({
  name: Joi.string().min(3).max(100).required().messages({
    "string.empty": "Accommodation name is required",
    "string.min": "Accommodation name must be at least 3 characters long",
    "string.max": "Accommodation name must be at most 100 characters long",
    "any.required": "Accommodation name is required",
  }),
  description: Joi.string().min(10).max(200).required().messages({
    "string.empty": "Description is required",
    "string.min": "Description must be at least 10 characters long",
    "string.max": "Description must be at most 200 characters long",
    "any.required": "Description is required",
  }),
  address: Joi.string().required().messages({
    "string.empty": "Address is required",
    "any.required": "Address is required",
  }),
  city: Joi.string().required().messages({
    "string.empty": "City is required",
    "any.required": "City is required",
  }),
  province: Joi.string().required().messages({
    "string.empty": "Province is required",
    "any.required": "Province is required",
  }),
  pricePerNight: Joi.number().min(0).required().messages({
    "number.base": "Price per night must be a number",
    "number.min": "Price per night must be greater than or equal to 0",
    "any.required": "Price per night is required",
  }),
  images: Joi.array().items(Joi.string().min(1)).optional().messages({
    "string.base": "Each image must be a valid string path",
    "string.empty": "Image path must not be empty",
  }),
  status: Joi.string().valid("available", "unavailable").optional().messages({
    "any.only": "Status must be either available or unavailable",
  }),
});

export const updateAccommodationSchema = Joi.object({
  name: Joi.string().min(3).max(100).optional().messages({
    "string.min": "Accommodation name must be at least 3 characters long",
    "string.max": "Accommodation name must be at most 100 characters long",
  }),
  description: Joi.string().min(10).max(200).optional().messages({
    "string.min": "Description must be at least 10 characters long",
    "string.max": "Description must be at most 200 characters long",
  }),
  address: Joi.string().optional(),
  city: Joi.string().optional(),
  province: Joi.string().optional(),
  pricePerNight: Joi.number().min(0).optional().messages({
    "number.base": "Price per night must be a number",
    "number.min": "Price per night must be greater than or equal to 0",
  }),
  images: Joi.array().items(Joi.string().min(1)).optional().messages({
    "string.base": "Each image must be a valid string path",
    "string.empty": "Image path must not be empty",
  }),
  status: Joi.string().valid("available", "unavailable").optional().messages({
    "any.only": "Status must be either available or unavailable",
  }),
});
