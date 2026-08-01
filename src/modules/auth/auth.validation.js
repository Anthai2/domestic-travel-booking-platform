import Joi from "joi";
export const registerSchema = Joi.object({
  fullName: Joi.string().min(3).max(50).required(),
  username: Joi.string().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid("customer", "admin", "provider").optional(),
  phone: Joi.string().allow("", null).optional(),
  avatar: Joi.string().allow("", null).optional(),
});

export const loginSchema = Joi.object({
  username: Joi.string().min(3).max(30).required(),
  password: Joi.string().min(6).required(),
});

export const verifyEmailOtpSchema = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(6).required(),
});

export const resendEmailOtpSchema = Joi.object({
  email: Joi.string().email().required(),
});
