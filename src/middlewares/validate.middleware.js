import { sendError } from "../utils/response.js";

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    const errors = error.details.map((item) => ({
      field: item.path.join("."),
      message: item.message.replace(/"/g, ""),
    }));
    return sendError(res, {
      status: 400,
      message: "Validation error",
      errors,
    });
  }
  req.body = value;
  next();
};

export default validate;
