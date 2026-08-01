import jwt from "jsonwebtoken";

const rethrowJwtError = (error, tokenType) => {
  if (error?.name === "TokenExpiredError") {
    console.error(`[JWT:${tokenType}] Token expired at ${error.expiredAt}`);
    throw new Error(`${tokenType} expired`);
  }

  if (error?.name === "JsonWebTokenError") {
    console.error(`[JWT:${tokenType}] Invalid token: ${error.message}`);
    throw new Error(`Invalid ${tokenType}`);
  }

  if (error?.name === "NotBeforeError") {
    console.error(`[JWT:${tokenType}] Token not active: ${error.date}`);
    throw new Error(`${tokenType} not active yet`);
  }

  console.error(`[JWT:${tokenType}] Verify failed: ${error?.message || "Unknown error"}`);
  throw new Error(`Failed to verify ${tokenType}`);
};

export const signAccessToken = (payload) => {
  if (!process.env.JWT_ACCESS_SECRET) {
    throw new Error("JWT_ACCESS_SECRET is missing in environment variables");
  }
  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || "1d",
  });
};

export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
  } catch (error) {
    rethrowJwtError(error, "access token");
  }
};

export const signRefreshToken = (payload) => {
  if (!process.env.JWT_REFRESH_SECRET) {
    throw new Error("JWT_REFRESH_SECRET is missing in environment variables");
  }
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d",
  });
};

export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch (error) {
    rethrowJwtError(error, "refresh token");
  }
};
