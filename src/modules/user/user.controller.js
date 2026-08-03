import {
  getProfile,
  updateProfile,
  getUsers,
  getUserById,
  adminUpdateUser,
  deleteUser,
} from "./user.service.js";
import { sendSuccess } from "../../utils/response.js";

export const getProfileHandler = async (req, res, next) => {
  try {
    const user = await getProfile(req.user);

    return sendSuccess(res, {
      status: 200,
      message: "User profile fetched successfully",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfileHandler = async (req, res, next) => {
  try {
    const user = await updateProfile(req.user, req.body);

    return sendSuccess(res, {
      status: 200,
      message: "Update profile successfully",
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getUsersHandler = async (req, res, next) => {
  try {
    const result = await getUsers(req.query);

    return sendSuccess(res, {
      status: 200,
      message: "Get users successfully",
      data: {
        items: result.items,
      },
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserByIdHandler = async (req, res, next) => {
  try {
    const user = await getUserById(req.params.id);

    return sendSuccess(res, {
      status: 200,
      message: "Get user successfully",
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const adminUpdateUserHandler = async (req, res, next) => {
  try {
    const user = await adminUpdateUser(req.params.id, req.body);

    return sendSuccess(res, {
      status: 200,
      message: "Update user successfully",
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUserHandler = async (req, res, next) => {
  try {
    await deleteUser(req.params.id);

    return sendSuccess(res, {
      status: 200,
      message: "Delete user successfully",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
