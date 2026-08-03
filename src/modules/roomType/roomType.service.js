import RoomType from "./roomType.model.js";
import Accommodation from "../accommodation/accommodation.model.js";
import ApiError from "../../utils/ApiError.js";

export const createRoomType = async (payload, currentUser) => {
  const accommodation = await Accommodation.findById(payload.accommodation);
  if (!accommodation) {
    throw new ApiError(404, "Accommodation not found");
  }

  const isAdmin = currentUser.role === "admin";
  const isProvider =
    currentUser.role === "provider" &&
    accommodation.provider.toString() === currentUser.userId.toString();

  if (!isAdmin && !isProvider) {
    throw new ApiError(
      403,
      "You are not authorized to create a room type for this accommodation",
    );
  }

  const roomType = await RoomType.create({
    ...payload,
    provider: accommodation.provider,
  });
  return roomType;
};

export const getRoomTypes = async (queryParams) => {
  const {
    page = 1,
    limit = 10,
    accommodationId,
    search,
    isActive,
  } = queryParams;
  const pageNumber = Math.max(Number(page) || 1, 1);
  const limitNumber = Math.max(Number(limit) || 10, 1);
  const skip = (pageNumber - 1) * limitNumber;

  const filter = {};
  if (accommodationId) {
    filter.accommodation = accommodationId;
  }

  if (isActive !== undefined) {
    filter.isActive = isActive === "true";
  }

  if (search) {
    filter.name = { $regex: search, $options: "i" };
  }

  const [items, total] = await Promise.all([
    RoomType.find(filter)
      .populate("accommodation", "name city province")
      .populate("provider", "fullName email")
      .sort("-createdAt")
      .skip(skip)
      .limit(limitNumber),
    RoomType.countDocuments(filter),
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
export const getRoomTypeById = async (id) => {
  const roomType = await RoomType.findById(id)
    .populate("accommodation", "name city province")
    .populate("provider", "fullName email");

  if (!roomType) {
    throw new ApiError(404, "Room type not found");
  }

  return roomType;
};

export const updateRoomType = async (id, payload, currentUser) => {
  const roomType = await RoomType.findById(id);

  if (!roomType) {
    throw new ApiError(404, "Room type not found");
  }

  const isAdmin = currentUser.role === "admin";
  const isOwner =
    roomType.provider.toString() === currentUser.userId.toString();

  if (!isAdmin && !isOwner) {
    throw new ApiError(403, "You are not authorized to update this room type");
  }

  Object.assign(roomType, payload);
  await roomType.save();

  return roomType;
};

export const deleteRoomType = async (id, currentUser) => {
  const roomType = await RoomType.findById(id);

  if (!roomType) {
    throw new ApiError(404, "Room type not found");
  }

  const isAdmin = currentUser.role === "admin";
  const isOwner =
    roomType.provider.toString() === currentUser.userId.toString();

  if (!isAdmin && !isOwner) {
    throw new ApiError(403, "You are not authorized to delete this room type");
  }

  await roomType.deleteOne();
  return { deleted: true };
};
