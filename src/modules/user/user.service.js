import User from "./user.model.js";
import ApiError from "../../utils/ApiError.js";

export const getProfile = async (currentUser) => {
  const user = await User.findById(currentUser.userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return user;
};

export const updateProfile = async (currentUser, payload) => {
  const user = await User.findById(currentUser.userId);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const allowedUpdates = ["fullName", "phone", "avatar"];
  for (const key of allowedUpdates) {
    if (payload[key] !== undefined) {
      user[key] = payload[key];
    }
  }

  await user.save();
  return user;
};

export const getUsers = async (queryParams) => {
  const { page = 1, limit = 10, role, search, isActive } = queryParams;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const limitNumber = Math.max(Number(limit) || 10, 1);
  const skip = (pageNumber - 1) * limitNumber;

  const filter = {};
  if (role) {
    filter.role = role;
  }

  if (isActive !== undefined) {
    filter.isActive = isActive === "true";
  }

  if (search) {
    filter.$or = [
      { fullName: { $regex: search, $options: "i" } },
      { username: { $regex: search, $options: "i" } },
      { phone: { $regex: search, $options: "i" } },
    ];
  }
  const [items, total] = await Promise.all([
    User.find(filter).sort("-createdAt").skip(skip).limit(limitNumber),
    User.countDocuments(filter),
  ]);

  return {
    items,
    meta: {
      page: pageNumber,
      limit: limitNumber,
      total,
      totalPages: Math.ceil(total / limitNumber),
    },
  };
};

export const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return user;
};

export const adminUpdateUser = async (id, payload) => {
  const user = await User.findById(id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const allowedFields = ["fullName", "phone", "avatar", "role", "isActive"];

  for (const key of allowedFields) {
    if (payload[key] !== undefined) {
      user[key] = payload[key];
    }
  }

  await user.save();
  return user;
};

export const deleteUser = async (id) => {
  const user = await User.findById(id);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  user.isActive = false;
  await user.save();

  return { deleted: true };
};
