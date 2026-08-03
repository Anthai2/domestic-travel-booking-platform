import multer from "multer";
import { sendError } from "../utils/response.js";

const errorMiddleware = (err, req, res) => {
  if (err instanceof SyntaxError && "body" in err) {
    return sendError(res, {
      status: 400,
      message: "Malformed JSON body",
      errors: [
        {
          field: "body",
          message: "Request body contains invalid JSON syntax",
        },
      ],
    });
  }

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

  const isApiRequest = req.originalUrl?.startsWith("/api/");
  const errors = err.errors;

  if (isApiRequest) {
    return sendError(res, {
      status,
      message,
      errors,
    });
  }

  return sendError(res, {
    status,
    message,
    errors,
  });
};

export default errorMiddleware;
