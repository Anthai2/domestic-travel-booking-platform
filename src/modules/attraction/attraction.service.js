import Attraction from "./attraction.model.js";
import ApiError from "../../utils/apiError.js";

export const createAttraction = async (payload, currentUser) => {
  const attraction = await Attraction.create({
    ...payload,
    provider: currentUser.userId,
  });

  return attraction;
};

export const getAttractions = async (queryParams) => {
  const {
    page = 1,
    limit = 10,
    city,
    province,
    category,
    search,
    isActive,
  } = queryParams;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const limitNumber = Math.max(Number(limit) || 10, 1);
  const skip = (pageNumber - 1) * limitNumber;

  const filter = {};

  if (city) {
    filter.city = city;
  }

  if (province) {
    filter.province = province;
  }

  if (category) {
    filter.category = category;
  }

  if (isActive !== undefined) filter.isActive = isActive === "true";

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { address: { $regex: search, $options: "i" } },
    ];
  }
  const [items, total] = await Promise.all([
    Attraction.find(filter)
      .populate("provider", "fullName email")
      .sort("-createdAt")
      .skip(skip)
      .limit(limitNumber),
    Attraction.countDocuments(filter),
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

export const getManagedAttractions = async (currentUser, queryParams) => {
  const {
    page = 1,
    limit = 10,
    city,
    province,
    category,
    search,
    isActive,
  } = queryParams;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const limitNumber = Math.max(Number(limit) || 10, 1);
  const skip = (pageNumber - 1) * limitNumber;

  const filter = {};

  if (currentUser.role === "provider") {
    filter.provider = currentUser.userId;
  }

  if (city) filter.city = city;
  if (province) filter.province = province;
  if (category) filter.category = category;
  if (isActive !== undefined) filter.isActive = isActive === "true";

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { address: { $regex: search, $options: "i" } },
    ];
  }

  const [items, total] = await Promise.all([
    Attraction.find(filter)
      .populate("provider", "fullName email")
      .sort("-createdAt")
      .skip(skip)
      .limit(limitNumber),
    Attraction.countDocuments(filter),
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

export const getAttractionById = async (id) => {
  const attraction = await Attraction.findById(id).populate(
    "provider",
    "fullName email",
  );

  if (!attraction) {
    throw new ApiError(404, "Attraction not found");
  }

  return attraction;
};

export const updateAttraction = async (id, payload, currentUser) => {
  const attraction = await Attraction.findById(id);

  if (!attraction) {
    throw new ApiError(404, "Attraction not found");
  }

  const isAdmin = currentUser.role === "admin";
  const isOwner =
    attraction.provider.toString() === currentUser.userId.toString();

  if (!isAdmin && !isOwner) {
    throw new ApiError(403, "You are not authorized to update this attraction");
  }

  Object.assign(attraction, payload);
  await attraction.save();

  return attraction;
};

export const deleteAttraction = async (id, currentUser) => {
  const attraction = await Attraction.findById(id);

  if (!attraction) {
    throw new ApiError(404, "Attraction not found");
  }

  const isAdmin = currentUser.role === "admin";
  const isOwner =
    attraction.provider.toString() === currentUser.userId.toString();

  if (!isAdmin && !isOwner) {
    throw new ApiError(403, "You are not authorized to delete this attraction");
  }

  await attraction.deleteOne();
  return { deleted: true };
};
