import Booking from "./booking.model.js";
import RoomType from "../roomType/roomType.model.js";
import Accommodation from "../accommodation/accommodation.model.js";
import ApiError from "../../utils/ApiError.js";
import { getIO } from "../../config/socket.js";

const calculateNights = (checkIn, checkOut) => {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.ceil((checkOut - checkIn) / msPerDay);
};

export const createBooking = async (payload, currentUser) => {
  const { roomTypeId, checkIn, checkOut, guests, note } = payload;

  const roomType = await RoomType.findById(roomTypeId);
  if (!roomType) {
    throw new ApiError(404, "Room type not found");
  }

  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  if (checkInDate >= checkOutDate) {
    throw new ApiError(400, "Check-in date must be before check-out date");
  }

  if (guests > roomType.capacity) {
    throw new ApiError(400, "Guests exceed room capacity");
  }

  const overlappedBookings = await Booking.countDocuments({
    roomType: roomType._id,
    bookingStatus: { $ne: "cancelled" },
    checkIn: { $lt: checkOutDate },
    checkOut: { $gt: checkInDate },
  });

  if (overlappedBookings >= roomType.quantity) {
    throw new ApiError(409, "No rooms available for the selected dates");
  }

  const nights = calculateNights(checkInDate, checkOutDate);
  const totalPrice = nights * roomType.pricePerNight;

  const booking = await Booking.create({
    user: currentUser.userId,
    accommodation: roomType.accommodation,
    roomType: roomType._id,
    checkIn: checkInDate,
    checkOut: checkOutDate,
    guests,
    totalPrice,
    bookingStatus: "pending",
    note: note || "",
  });
  try {
    const io = getIO();
    io.emit("booking:new", {
      type: "room-booking",
      bookingId: booking._id,
      status: booking.bookingStatus,
      userId: booking.user,
      roomTypeId: booking.roomType,
      accommodationId: booking.accommodation,
    });
  } catch (error) {
    console.error("Emit booking:new failed:", error.message);
  }
  return booking;
};

export const getMyBookings = async (currentUser, queryParams) => {
  const { page = 1, limit = 10, bookingStatus } = queryParams;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const limitNumber = Math.max(Number(limit) || 10, 1);
  const skip = (pageNumber - 1) * limitNumber;

  const filter = { user: currentUser.userId };

  if (bookingStatus) {
    filter.bookingStatus = bookingStatus;
  }

  const [items, total] = await Promise.all([
    Booking.find(filter)
      .populate("accommodation", "name city province")
      .populate("roomType", "name pricePerNight capacity")
      .sort("-createdAt")
      .skip(skip)
      .limit(limitNumber),
    Booking.countDocuments(filter),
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

export const getAllBookings = async (currentUser, queryParams) => {
  if (!["admin", "provider"].includes(currentUser.role)) {
    throw new ApiError(403, "You are not authorized to view booking list");
  }

  const { page = 1, limit = 10, bookingStatus } = queryParams;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const limitNumber = Math.max(Number(limit) || 10, 1);
  const skip = (pageNumber - 1) * limitNumber;

  const filter = {};

  if (bookingStatus) {
    filter.bookingStatus = bookingStatus;
  }

  const [items, total] = await Promise.all([
    Booking.find(filter)
      .populate("accommodation", "name city province provider")
      .populate("roomType", "name pricePerNight capacity")
      .populate("user", "fullName email role")
      .sort("-createdAt")
      .skip(skip)
      .limit(limitNumber),
    Booking.countDocuments(filter),
  ]);

  const normalizedItems = items.filter((item) => {
    if (currentUser.role === "admin") {
      return true;
    }

    if (!item.accommodation) {
      return false;
    }

    return (
      item.accommodation?.provider?.toString?.() ===
      currentUser.userId.toString()
    );
  });

  return {
    items: normalizedItems,
    meta: {
      page: pageNumber,
      limit: limitNumber,
      total: normalizedItems.length,
      totalPages: Math.ceil(normalizedItems.length / limitNumber) || 1,
    },
  };
};

export const getBookingById = async (id, currentUser) => {
  const booking = await Booking.findById(id)
    .populate("accommodation", "name city province")
    .populate("roomType", "name pricePerNight capacity")
    .populate("user", "fullName email");

  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  const isOwner = booking.user._id.toString() === currentUser.userId.toString();
  const isAdmin = currentUser.role === "admin";
  const isProviderOwner =
    currentUser.role === "provider" &&
    booking.accommodation?.provider?.toString?.() === currentUser.userId.toString();

  if (!isOwner && !isAdmin && !isProviderOwner) {
    throw new ApiError(403, "You are not authorized to view this booking");
  }

  return booking;
};

export const cancelBooking = async (id, currentUser) => {
  const booking = await Booking.findById(id);

  if (!booking) {
    throw new ApiError(404, "Booking not found");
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
    io.emit("booking:cancelled", {
      type: "room-booking",
      bookingId: booking._id,
      status: booking.bookingStatus,
      userId: booking.user,
    });
  } catch (error) {
    console.error("Emit booking:cancelled failed:", error.message);
  }

  return booking;
};

export const updateBookingStatus = async (id, payload, currentUser) => {
  const { bookingStatus } = payload;

  const booking = await Booking.findById(id);

  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  const isAdmin = currentUser.role === "admin";
  let isProviderOwner = false;

  if (currentUser.role === "provider") {
    const accommodation = await Accommodation.findById(booking.accommodation);
    isProviderOwner =
      accommodation?.provider?.toString() === currentUser.userId.toString();
  }

  if (!isAdmin && !isProviderOwner) {
    throw new ApiError(
      403,
      "You are not authorized to update booking status",
    );
  }

  if (booking.bookingStatus === "cancelled") {
    throw new ApiError(400, "Cancelled booking cannot be updated");
  }

  if (booking.bookingStatus === "completed") {
    throw new ApiError(400, "Completed booking cannot be updated");
  }

  const allowedTransitions = {
    pending: ["confirmed", "cancelled"],
    confirmed: ["completed", "cancelled"],
  };

  const nextStatuses = allowedTransitions[booking.bookingStatus] || [];

  if (!nextStatuses.includes(bookingStatus)) {
    throw new ApiError(
      400,
      `Cannot change booking status from ${booking.bookingStatus} to ${bookingStatus}`,
    );
  }

  booking.bookingStatus = bookingStatus;
  await booking.save();

  try {
    const io = getIO();
    io.emit("booking:updated", {
      type: "room-booking",
      bookingId: booking._id,
      status: booking.bookingStatus,
      userId: booking.user,
      accommodationId: booking.accommodation,
      roomTypeId: booking.roomType,
    });
  } catch (error) {
    console.error("Emit booking:updated failed:", error.message);
  }

  return booking;
};
