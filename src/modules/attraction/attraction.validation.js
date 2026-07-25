import Joi from "joi";

export const createAttractionSchema = Joi.object({
  name: Joi.string().min(3).max(120).required(),
  description: Joi.string().max(1000).required(),
  address: Joi.string().required(),
  city: Joi.string().required(),
  province: Joi.string().required(),
  price: Joi.number().min(0).required(),
  quantity: Joi.number().integer().min(1).required(),
  images: Joi.array().items(Joi.string().min(1)).optional(),
  category: Joi.string().allow("", null).optional(),
  openingHours: Joi.string().allow("", null).optional(),
});

export const updateAttractionSchema = Joi.object({
  name: Joi.string().min(3).max(120).optional(),
  description: Joi.string().max(1000).optional(),
  address: Joi.string().optional(),
  city: Joi.string().optional(),
  province: Joi.string().optional(),
  price: Joi.number().min(0).optional(),
  quantity: Joi.number().integer().min(1).optional(),
  images: Joi.array().items(Joi.string().min(1)).optional(),
  category: Joi.string().allow("", null).optional(),
  openingHours: Joi.string().allow("", null).optional(),
  isActive: Joi.boolean().optional(),
});
