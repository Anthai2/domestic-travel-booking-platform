import { registerUser, loginUser, getCurrentUser } from "./auth.service.js";
import { sendSuccess } from "../../utils/response.js";

export const register = async (req, res, next) => {
  try {
    const user = await registerUser(req.body);

    return sendSuccess(res, {
      status: 201,
      message: "User registered successfully",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const result = await loginUser(req.body);

    return sendSuccess(res, {
      status: 200,
      message: "Login successfully",
      data: {
        auth: result,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const me = async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user.id);

    return sendSuccess(res, {
      status: 200,
      message: "Get current user successfully",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};
