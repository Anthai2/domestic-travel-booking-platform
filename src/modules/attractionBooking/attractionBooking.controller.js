import {
  createAttractionBooking,
  getMyAttractionBookings,
  getAttractionBookingById,
  cancelAttractionBooking,
} from "./attractionBooking.service.js";
import { sendSuccess } from "../../utils/response.js";

export const createAttractionBookingHandler = async (req, res, next) => {
  try {
    const booking = await createAttractionBooking(req.body, req.user);

    return sendSuccess(res, {
      status: 201,
      message: "Create attraction booking successfully",
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

export const getMyAttractionBookingsHandler = async (req, res, next) => {
  try {
    const result = await getMyAttractionBookings(req.user, req.query);

    return sendSuccess(res, {
      status: 200,
      message: "Get my attraction bookings successfully",
      data: { items: result.items },
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getAttractionBookingByIdHandler = async (req, res, next) => {
  try {
    const booking = await getAttractionBookingById(req.params.id, req.user);

    return sendSuccess(res, {
      status: 200,
      message: "Get attraction booking successfully",
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};

export const cancelAttractionBookingHandler = async (req, res, next) => {
  try {
    const booking = await cancelAttractionBooking(req.params.id, req.user);

    return sendSuccess(res, {
      status: 200,
      message: "Cancel attraction booking successfully",
      data: { booking },
    });
  } catch (error) {
    next(error);
  }
};
