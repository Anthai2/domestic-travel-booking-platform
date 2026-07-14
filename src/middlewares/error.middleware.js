import { sendError } from "../utils/response.js";

const errorMiddleware = (err, req, res, next) => {
  const status = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  return sendError(res, {
    success: false,
    status,
    message,
  });
};
export default errorMiddleware;
