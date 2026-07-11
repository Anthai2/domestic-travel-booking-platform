import { registerUser, loginUser, getCurrentUser } from "./auth.service.js";

export const register = async (req, res, next) => {
  try {
    const user = await registerUser(req.body);
    res.status(201).json({ message: "User registered successfully", user });
  } catch (error) {
    next(error);
  }
};
export const login = async (req, res, next) => {
  try {
    const result = await loginUser(req.body);
    res.status(200).json({ message: "Login successful", data: result });
  } catch (error) {
    next(error);
  }
};

export const me = async (req, res, next) => {
  try {
    const user = await getCurrentUser(req.user.userId);
    res
      .status(200)
      .json({ message: "Current user fetched successfully", data: user });
  } catch (error) {
    next(error);
  }
};
