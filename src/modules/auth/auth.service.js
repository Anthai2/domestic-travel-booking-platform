import bcrypt from "bcryptjs";
import User from "../user/user.model.js";
import { signAccessToken, signRefreshToken } from "../../utils/jwt.js";
import ApiError from "../../utils/ApiError.js";
import {
  sendVerificationOtpEmail,
  sendWelcomeEmail,
} from "../mail/mail.service.js";

const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

export const registerUser = async (payload) => {
  const { fullName, username, email, password, role, phone, avatar } = payload;

  const existingUsername = await User.findOne({ username });
  if (existingUsername) {
    throw new ApiError(400, "Username already exists");
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ApiError(400, "Email already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const otp = generateOtp();
  const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

  const user = await User.create({
    fullName,
    username,
    email,
    emailVerified: false,
    emailOtp: otp,
    emailOtpExpiresAt: otpExpiresAt,
    password: hashedPassword,
    role: role || "customer",
    phone,
    avatar,
  });

  try {
    await sendVerificationOtpEmail({
      email: user.email,
      fullName: user.fullName,
      username: user.username,
      otp,
    });
  } catch (error) {
    console.error("Send verification OTP email failed:", error.message);
  }

  const userObject = user.toObject();
  delete userObject.password;
  return userObject;
};

export const verifyEmailOtp = async (payload) => {
  const { email, otp } = payload;

  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.emailVerified) {
    throw new ApiError(400, "Email already verified");
  }

  if (!user.emailOtp) {
    throw new ApiError(400, "No OTP found. Please request a new OTP");
  }

  if (user.emailOtp !== otp) {
    throw new ApiError(400, "Invalid OTP");
  }

  if (!user.emailOtpExpiresAt || user.emailOtpExpiresAt < new Date()) {
    throw new ApiError(400, "OTP expired");
  }

  user.emailVerified = true;
  user.emailOtp = "";
  user.emailOtpExpiresAt = null;
  await user.save();

  try {
    await sendWelcomeEmail({
      email: user.email,
      fullName: user.fullName,
      username: user.username,
    });
  } catch (error) {
    console.error("Send welcome email failed:", error.message);
  }

  return user;
};

export const resendEmailOtp = async (payload) => {
  const { email } = payload;

  const user = await User.findOne({ email });
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.emailVerified) {
    throw new ApiError(400, "Email already verified");
  }

  const otp = generateOtp();
  user.emailOtp = otp;
  user.emailOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await user.save();

  try {
    await sendVerificationOtpEmail({
      email: user.email,
      fullName: user.fullName,
      username: user.username,
      otp,
    });
  } catch (error) {
    console.error("Resend verification OTP email failed:", error.message);
  }

  return { resent: true };
};

export const loginUser = async (payload) => {
  const { username, password } = payload;
  const user = await User.findOne({ username }).select("+password");
  if (!user) {
    throw new ApiError(401, "Invalid username or password");
  }
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid username or password");
  }

  if (!user.emailVerified) {
    throw new ApiError(403, "Please verify your email before logging in");
  }

  const accessToken = signAccessToken({
    userId: user._id,
    role: user.role,
    username: user.username,
    email: user.email,
  });
  const refreshToken = signRefreshToken({
    userId: user._id,
    role: user.role,
    username: user.username,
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
