import {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingById,
  cancelBooking,
  updateBookingStatus,
} from "./booking.service.js";
import { sendSuccess } from "../../utils/response.js";

export const createBookingHandler = async (req, res, next) => {
  try {
    const booking = await createBooking(req.body, req.user);

    return sendSuccess(res, {
      status: 201,
      message: "Create booking successfully",
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

export const getMyBookingsHandler = async (req, res, next) => {
  try {
    const result = await getMyBookings(req.user, req.query);

    return sendSuccess(res, {
      status: 200,
      message: "Get my bookings successfully",
      data: { items: result.items },
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllBookingsHandler = async (req, res, next) => {
  try {
    const result = await getAllBookings(req.user, req.query);

    return sendSuccess(res, {
      status: 200,
      message: "Get bookings successfully",
      data: { items: result.items },
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getBookingByIdHandler = async (req, res, next) => {
  try {
    const booking = await getBookingById(req.params.id, req.user);

    return sendSuccess(res, {
      status: 200,
      message: "Get booking successfully",
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

export const cancelBookingHandler = async (req, res, next) => {
  try {
    const booking = await cancelBooking(req.params.id, req.user);

    return sendSuccess(res, {
      status: 200,
      message: "Cancel booking successfully",
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

export const updateBookingStatusHandler = async (req, res, next) => {
  try {
    const booking = await updateBookingStatus(
      req.params.id,
      req.body,
      req.user,
    );

    return sendSuccess(res, {
      status: 200,
      message: "Update booking status successfully",
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};
