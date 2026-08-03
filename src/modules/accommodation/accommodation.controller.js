import {
  createAccommodation,
  getAllAccommodations,
  getManagedAccommodations,
  getAccommodationById,
  updateAccommodation,
  deleteAccommodation,
} from "./accommodation.service.js";
import { sendSuccess } from "../../utils/response.js";

export const createAccommodationHandler = async (req, res, next) => {
  try {
    const accommodation = await createAccommodation(req.body, req.user);

    return sendSuccess(res, {
      status: 201,
      message: "Create accommodation successfully",
      data: {
        accommodation,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllAccommodationsHandler = async (req, res, next) => {
  try {
    const result = await getAllAccommodations(req.query);

    return sendSuccess(res, {
      status: 200,
      message: "Get accommodations successfully",
      data: {
        items: result.items,
      },
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getManagedAccommodationsHandler = async (req, res, next) => {
  try {
    const result = await getManagedAccommodations(req.user, req.query);

    return sendSuccess(res, {
      status: 200,
      message: "Get managed accommodations successfully",
      data: {
        items: result.items,
      },
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getAccommodationByIdHandler = async (req, res, next) => {
  try {
    const accommodation = await getAccommodationById(req.params.id);

    return sendSuccess(res, {
      status: 200,
      message: "Get accommodation successfully",
      data: {
        accommodation,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateAccommodationHandler = async (req, res, next) => {
  try {
    const accommodation = await updateAccommodation(
      req.params.id,
      req.body,
      req.user,
    );

    return sendSuccess(res, {
      status: 200,
      message: "Update accommodation successfully",
      data: {
        accommodation,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAccommodationHandler = async (req, res, next) => {
  try {
    await deleteAccommodation(req.params.id, req.user);

    return sendSuccess(res, {
      status: 200,
      message: "Delete accommodation successfully",
      data: {},
    });
  } catch (error) {
    next(error);
  }
};
