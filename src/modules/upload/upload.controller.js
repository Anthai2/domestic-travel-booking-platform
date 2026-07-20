import ApiError from "../../utils/ApiError.js";
import { sendSuccess } from "../../utils/response.js";

export const uploadSingleFile = async (req, res, next) => {
  try {
    if (!req.file) {
      throw new ApiError(400, "No file uploaded");
    }
    return sendSuccess(res, {
      status: 200,
      message: "File uploaded successfully",
      data: {
        file: {
          filename: req.file.filename,
          originalName: req.file.originalname,
          mimeType: req.file.mimetype,
          size: req.file.size,
          path: `/uploads/images/${req.file.filename}`,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
