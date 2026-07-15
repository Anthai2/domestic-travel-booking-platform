import multer from "multer";
import { sendError } from "../utils/response.js";

const errorMiddleware = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return sendError(res, {
        status: 400,
        message: "File too large",
      });
    }
  }

  const status = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  return sendError(res, {
    status,
    message,
  });
};

export default errorMiddleware;
