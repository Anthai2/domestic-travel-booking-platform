import Joi from "joi";

// user update profile
export const updateProfileSchema = Joi.object({
  fullName: Joi.string().min(3).max(50).optional().messages({
    "string.min": "Full name must be at least 3 characters long",
    "string.max": "Full name must be at most 50 characters long",
  }),
  phone: Joi.string().allow("", null).optional(),
  avatar: Joi.string().min(1).optional().messages({
    "string.base": "Avatar must be a valid string path",
    "string.empty": "Avatar must not be empty",
  }),
});

// admin update user
export const adminUpdateUserSchema = Joi.object({
  fullName: Joi.string().min(3).max(50).optional().messages({
    "string.min": "Full name must be at least 3 characters long",
    "string.max": "Full name must be at most 50 characters long",
  }),
  phone: Joi.string().allow("", null).optional(),
  avatar: Joi.string().min(1).optional().messages({
    "string.base": "Avatar must be a valid string path",
    "string.empty": "Avatar must not be empty",
  }),
  role: Joi.string()
    .valid("customer", "admin", "provider")
    .optional()
    .messages({
      "any.only": "Role must be either customer, admin, or provider",
    }),
  isActive: Joi.boolean().optional(),
});
