import { sendSuccess } from "../../utils/response.js";
import { getDashboardSummary } from "./dashboard.service.js";

export const getDashboardSummaryHandler = async (req, res, next) => {
  try {
    const result = await getDashboardSummary(req.user);

    return sendSuccess(res, {
      status: 200,
      message: "Get dashboard summary successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};