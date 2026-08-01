import Joi from "joi";

export const createRoomTypeSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  description: Joi.string().max(500).allow("", null).optional(),
  pricePerNight: Joi.number().min(0).required(),
  capacity: Joi.number().integer().min(1).required(),
  quantity: Joi.number().integer().min(1).required(),
  images: Joi.array().items(Joi.string().min(1)).optional().messages({
    "string.base": "Each image must be a valid string path",
    "string.empty": "Image path must not be empty",
  }),
  amenities: Joi.array().items(Joi.string()).optional(),
  accommodation: Joi.string().required(),
});

export const updateRoomTypeSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  description: Joi.string().max(500).allow("", null).optional(),
  pricePerNight: Joi.number().min(0).optional(),
  capacity: Joi.number().integer().min(1).optional(),
  quantity: Joi.number().integer().min(1).optional(),
  images: Joi.array().items(Joi.string()).optional().messages({
    "string.base": "Each image must be a valid string path",
    "string.empty": "Image path must not be empty",
  }),
  amenities: Joi.array().items(Joi.string()).optional(),
  isActive: Joi.boolean().optional(),
});
