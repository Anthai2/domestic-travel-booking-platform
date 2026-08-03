import ApiError from "../utils/ApiError.js";
import { sendError } from "../utils/response.js";

const notFoundMiddleware = (req, res, next) => {
  if (req.originalUrl?.startsWith("/api/")) {
    return sendError(res, {
      status: 404,
      message: `Route ${req.originalUrl} not found`,
    });
  }

  next(new ApiError(404, `Route ${req.originalUrl} not found`));
};

export default notFoundMiddleware;
