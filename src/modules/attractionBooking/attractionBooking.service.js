import Attraction from "../attraction/attraction.model.js";
import AttractionBooking from "./attractionBooking.model.js";
import ApiError from "../../utils/ApiError.js";
import { getIO } from "../../config/socket.js";

export const createAttractionBooking = async (payload, currentUser) => {
  const { attractionId, useDate, quantity, note } = payload;

  const attraction = await Attraction.findById(attractionId);
  if (!attraction) {
    throw new ApiError(404, "Attraction not found");
  }

  if (!attraction.isActive) {
    throw new ApiError(400, "This attraction is not available for booking");
  }

  const useDateObj = new Date(useDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (useDateObj < today) {
    throw new ApiError(400, "Use date cannot be in the past");
  }

  const bookedQuantity = await AttractionBooking.aggregate([
    {
      $match: {
        attraction: attraction._id,
        bookingStatus: { $ne: "cancelled" },
        useDate: useDateObj,
      },
    },
    {
      $group: {
        _id: null,
        totalBooked: { $sum: "$quantity" },
      },
    },
  ]);

  const totalBooked = bookedQuantity[0]?.totalBooked || 0;

  if (totalBooked + quantity > attraction.quantity) {
    throw new ApiError(409, "Not enough tickets available for selected date");
  }

  const totalPrice = quantity * attraction.price;

  const booking = await AttractionBooking.create({
    user: currentUser.userId,
    attraction: attraction._id,
    useDate: useDateObj,
    quantity,
    totalPrice,
    bookingStatus: "pending",
    note: note || "",
  });

  try {
    const io = getIO();
    io.emit("attraction-booking:new", {
      type: "attraction-booking",
      bookingId: booking._id,
      status: booking.bookingStatus,
      userId: booking.user,
      attractionId: booking.attraction,
    });
  } catch (error) {
    console.error("Emit attraction-booking:new failed:", error.message);
  }

  return booking;
};

export const getMyAttractionBookings = async (currentUser, queryParams) => {
  const { page = 1, limit = 10, bookingStatus } = queryParams;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const limitNumber = Math.max(Number(limit) || 10, 1);
  const skip = (pageNumber - 1) * limitNumber;

  const filter = { user: currentUser.userId };
  if (bookingStatus) {
    filter.bookingStatus = bookingStatus;
  }

  const [items, total] = await Promise.all([
    AttractionBooking.find(filter)
      .populate("attraction", "name city province price")
      .sort("-createdAt")
      .skip(skip)
      .limit(limitNumber),
    AttractionBooking.countDocuments(filter),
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

export const getAttractionBookingById = async (id, currentUser) => {
  const booking = await AttractionBooking.findById(id)
    .populate("attraction", "name city province price")
    .populate("user", "fullName email");

  if (!booking) {
    throw new ApiError(404, "Attraction booking not found");
  }

  const isOwner = booking.user._id.toString() === currentUser.userId.toString();
  const isAdmin = currentUser.role === "admin";

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, "You are not authorized to view this booking");
  }

  return booking;
};

export const cancelAttractionBooking = async (id, currentUser) => {
  const booking = await AttractionBooking.findById(id);

  if (!booking) {
    throw new ApiError(404, "Attraction booking not found");
  }

  const isOwner = booking.user.toString() === currentUser.userId.toString();
  const isAdmin = currentUser.role === "admin";

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, "You are not authorized to cancel this booking");
  }

  if (booking.bookingStatus === "cancelled") {
    throw new ApiError(400, "Booking is already cancelled");
  }

  if (booking.bookingStatus === "completed") {
    throw new ApiError(400, "Completed booking cannot be cancelled");
  }

  booking.bookingStatus = "cancelled";
  await booking.save();
  try {
    const io = getIO();
    io.emit("attraction-booking:cancelled", {
      type: "attraction-booking",
      bookingId: booking._id,
      status: booking.bookingStatus,
      userId: booking.user,
      attractionId: booking.attraction,
    });
  } catch (error) {
    console.error("Emit attraction-booking:cancelled failed:", error.message);
  }

  return booking;
};

export const updateAttractionBookingStatus = async (
  id,
  payload,
  currentUser,
) => {
  const booking = await AttractionBooking.findById(id);

  if (!booking) {
    throw new ApiError(404, "Attraction booking not found");
  }

  const isAdmin = currentUser.role === "admin";
  const attraction = await Attraction.findById(booking.attraction);
  const isProviderOwner =
    currentUser.role === "provider" &&
    attraction?.provider?.toString() === currentUser.userId.toString();

  if (!isAdmin && !isProviderOwner) {
    throw new ApiError(
      403,
      "You are not authorized to update this attraction booking status",
    );
  }

  const nextStatus = payload.bookingStatus;
  const currentStatus = booking.bookingStatus;

  if (currentStatus === nextStatus) {
    throw new ApiError(400, "Booking already has this status");
  }

  const allowedTransitions = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["completed", "cancelled"],
    completed: [],
    cancelled: [],
  };

  if (!allowedTransitions[currentStatus]?.includes(nextStatus)) {
    throw new ApiError(
      400,
      `Cannot change booking status from ${currentStatus} to ${nextStatus}`,
    );
  }

  booking.bookingStatus = nextStatus;
  await booking.save();

  try {
    const io = getIO();
    io.emit("attraction-booking:status-updated", {
      type: "attraction-booking",
      bookingId: booking._id,
      status: booking.bookingStatus,
      userId: booking.user,
      attractionId: booking.attraction,
    });
  } catch (error) {
    console.error(
      "Emit attraction-booking:status-updated failed:",
      error.message,
    );
  }

  return booking;
};
