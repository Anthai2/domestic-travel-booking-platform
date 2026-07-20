import {
  createRoomType,
  getRoomTypes,
  getRoomTypeById,
  updateRoomType,
  deleteRoomType,
} from "./roomType.service.js";
import { sendSuccess } from "../../utils/response.js";

export const createRoomTypeHandler = async (req, res, next) => {
  try {
    const roomType = await createRoomType(req.body, req.user);

    return sendSuccess(res, {
      status: 201,
      message: "Create room type successfully",
      data: { roomType },
    });
  } catch (error) {
    next(error);
  }
};

export const getRoomTypesHandler = async (req, res, next) => {
  try {
    const result = await getRoomTypes(req.query);

    return sendSuccess(res, {
      status: 200,
      message: "Get room types successfully",
      data: { items: result.items },
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getRoomTypeByIdHandler = async (req, res, next) => {
  try {
    const roomType = await getRoomTypeById(req.params.id);

    return sendSuccess(res, {
      status: 200,
      message: "Get room type successfully",
      data: { roomType },
    });
  } catch (error) {
    next(error);
  }
};

export const updateRoomTypeHandler = async (req, res, next) => {
  try {
    const roomType = await updateRoomType(req.params.id, req.body, req.user);

    return sendSuccess(res, {
      status: 200,
      message: "Update room type successfully",
      data: { roomType },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteRoomTypeHandler = async (req, res, next) => {
  try {
    await deleteRoomType(req.params.id, req.user);

    return sendSuccess(res, {
      status: 200,
      message: "Delete room type successfully",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
