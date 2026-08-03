import Accommodation from "./accommodation.model.js";
import RoomType from "../roomType/roomType.model.js";
import Booking from "../booking/booking.model.js";
import ApiError from "../../utils/ApiError.js";

export const createAccommodation = async (payload, currentUser) => {
  const accommodation = await Accommodation.create({
    ...payload,
    provider: currentUser.userId,
  });

  return accommodation;
};

export const getAllAccommodations = async (queryParams) => {
  const {
    page = 1,
    limit = 10,
    sortBy = "-createdAt",
    province,
    city,
    status,
    search,
  } = queryParams;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const limitNumber = Math.max(Number(limit) || 10, 1);
  const skip = (pageNumber - 1) * limitNumber;

  const filter = {};

  if (province) {
    filter.province = province;
  }

  if (city) {
    filter.city = city;
  }

  if (status) {
    filter.status = status;
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { address: { $regex: search, $options: "i" } },
      { city: { $regex: search, $options: "i" } },
      { province: { $regex: search, $options: "i" } },
    ];
  }

  const [items, total] = await Promise.all([
    Accommodation.find(filter)
      .populate("provider", "fullName email role")
      .sort(sortBy)
      .skip(skip)
      .limit(limitNumber),
    Accommodation.countDocuments(filter),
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

export const getManagedAccommodations = async (currentUser, queryParams) => {
  const {
    page = 1,
    limit = 10,
    sortBy = "-createdAt",
    province,
    city,
    status,
    search,
  } = queryParams;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const limitNumber = Math.max(Number(limit) || 10, 1);
  const skip = (pageNumber - 1) * limitNumber;

  const filter = {};

  if (currentUser.role === "provider") {
    filter.provider = currentUser.userId;
  }

  if (province) filter.province = province;
  if (city) filter.city = city;
  if (status) filter.status = status;

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { address: { $regex: search, $options: "i" } },
      { city: { $regex: search, $options: "i" } },
      { province: { $regex: search, $options: "i" } },
    ];
  }

  const [items, total] = await Promise.all([
    Accommodation.find(filter)
      .populate("provider", "fullName email role")
      .sort(sortBy)
      .skip(skip)
      .limit(limitNumber),
    Accommodation.countDocuments(filter),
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

export const getAccommodationById = async (id) => {
  const accommodation = await Accommodation.findById(id).populate(
    "provider",
    "fullName email role",
  );

  if (!accommodation) {
    throw new ApiError(404, "Accommodation not found");
  }

  return accommodation;
};

export const updateAccommodation = async (id, payload, currentUser) => {
  const accommodation = await Accommodation.findById(id);

  if (!accommodation) {
    throw new ApiError(404, "Accommodation not found");
  }

  const isAdmin = currentUser.role === "admin";
  const isOwner =
    accommodation.provider.toString() === currentUser.userId.toString();

  if (!isAdmin && !isOwner) {
    throw new ApiError(
      403,
      "You are not authorized to update this accommodation",
    );
  }

  Object.assign(accommodation, payload);
  await accommodation.save();

  return accommodation;
};

export const deleteAccommodation = async (id, currentUser) => {
  const accommodation = await Accommodation.findById(id);

  if (!accommodation) {
    throw new ApiError(404, "Accommodation not found");
  }

  const isAdmin = currentUser.role === "admin";
  const isOwner =
    accommodation.provider.toString() === currentUser.userId.toString();

  if (!isAdmin && !isOwner) {
    throw new ApiError(
      403,
      "You are not authorized to delete this accommodation",
    );
  }

  const [roomTypeCount, bookingCount] = await Promise.all([
    RoomType.countDocuments({ accommodation: accommodation._id }),
    Booking.countDocuments({ accommodation: accommodation._id }),
  ]);

  if (roomTypeCount > 0 || bookingCount > 0) {
    throw new ApiError(
      400,
      "Cannot delete accommodation because it still has related room types or bookings",
    );
  }

  await accommodation.deleteOne();

  return { deleted: true };
};
