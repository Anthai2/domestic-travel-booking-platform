import bcrypt from "bcryptjs";
import User from "../user/user.model.js";
import { signAccessToken, signRefreshToken } from "../../utils/jwt.js";
import ApiError from "../../utils/ApiError.js";
export const registerUser = async (payload) => {
  const { fullName, email, password, role, phone, avatar } = payload;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(400, "Email already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    fullName,
    email,
    password: hashedPassword,
    role: role || "customer",
    phone,
    avatar,
  });
  const userObject = user.toObject();
  delete userObject.password;
  return userObject;
};

export const loginUser = async (payload) => {
  const { email, password } = payload;
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }
  const accessToken = signAccessToken({
    userId: user._id,
    role: user.role,
    email: user.email,
  });
  const refreshToken = signRefreshToken({
    userId: user._id,
    role: user.role,
    email: user.email,
  });

  const userObject = user.toObject();
  delete userObject.password;

  return {
    user: userObject,
    accessToken,
    refreshToken,
  };
};

export const getCurrentUser = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return user;
};
