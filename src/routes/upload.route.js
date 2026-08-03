import express from "express";
import { uploadSingle } from "../middlewares/upload.middleware.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { uploadSingleFile } from "../modules/upload/upload.controller.js";

const router = express.Router();

router.post("/single", authMiddleware, uploadSingle, uploadSingleFile);

export default router;
