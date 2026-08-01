import Review from "./review.model.js";
import Booking from "../booking/booking.model.js";
import AttractionBooking from "../attractionBooking/attractionBooking.model.js";
import Accommodation from "../accommodation/accommodation.model.js";
import Attraction from "../attraction/attraction.model.js";
import ApiError from "../../utils/ApiError.js";

const recalculateAccommodationRating = async (accommodationId) => {
  const stats = await Review.aggregate([
    {
      $match: {
        targetType: "accommodation",
        targetId:
          Accommodation.castObjectId?.(accommodationId) || accommodationId,
        isActive: true,
      },
    },
    {
      $group: {
        _id: null,
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const ratingAverage = stats[0]?.avgRating || 0;
  const ratingCount = stats[0]?.count || 0;

  await Accommodation.findByIdAndUpdate(accommodationId, {
    ratingAverage,
    ratingCount,
  });
};

const recalculateAttractionRating = async (attractionId) => {
  const stats = await Review.aggregate([
    {
      $match: {
        targetType: "attraction",
        targetId: Attraction.castObjectId?.(attractionId) || attractionId,
        isActive: true,
      },
    },
    {
      $group: {
        _id: null,
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const ratingAverage = stats[0]?.avgRating || 0;
  const ratingCount = stats[0]?.count || 0;

  await Attraction.findByIdAndUpdate(attractionId, {
    ratingAverage,
    ratingCount,
  });
};

const recalculateTargetRating = async (targetType, targetId) => {
  if (targetType === "accommodation") {
    await recalculateAccommodationRating(targetId);
  }

  if (targetType === "attraction") {
    await recalculateAttractionRating(targetId);
  }
};

export const createReview = async (payload, currentUser) => {
  const { targetType, targetId, bookingType, bookingId, rating, comment } =
    payload;

  const existingReview = await Review.findOne({
    user: currentUser.userId,
    bookingId,
  });

  if (existingReview) {
    throw new ApiError(409, "You have already reviewed this booking");
  }

  let booking;

  if (bookingType === "room") {
    booking = await Booking.findById(bookingId);

    if (!booking) {
      throw new ApiError(404, "Booking not found");
    }

    if (booking.user.toString() !== currentUser.userId.toString()) {
      throw new ApiError(403, "You are not authorized to review this booking");
    }

    if (booking.bookingStatus !== "completed") {
      throw new ApiError(400, "You can only review completed bookings");
    }

    if (targetType !== "accommodation") {
      throw new ApiError(400, "Target type does not match booking type");
    }

    if (booking.accommodation.toString() !== targetId) {
      throw new ApiError(400, "Target does not match booking accommodation");
    }
  }

  if (bookingType === "attraction") {
    booking = await AttractionBooking.findById(bookingId);

    if (!booking) {
      throw new ApiError(404, "Attraction booking not found");
    }

    if (booking.user.toString() !== currentUser.userId.toString()) {
      throw new ApiError(403, "You are not authorized to review this booking");
    }

    if (booking.bookingStatus !== "completed") {
      throw new ApiError(400, "You can only review completed bookings");
    }

    if (targetType !== "attraction") {
      throw new ApiError(400, "Target type does not match booking type");
    }

    if (booking.attraction.toString() !== targetId) {
      throw new ApiError(400, "Target does not match booked attraction");
    }
  }

  const review = await Review.create({
    user: currentUser.userId,
    targetType,
    targetId,
    bookingType,
    bookingId,
    rating,
    comment: comment || "",
  });

  await recalculateTargetRating(targetType, targetId);

  return review;
};

export const getReviews = async (queryParams) => {
  const { page = 1, limit = 10, targetType, targetId } = queryParams;

  const pageNumber = Math.max(Number(page) || 1, 1);
  const limitNumber = Math.max(Number(limit) || 10, 1);
  const skip = (pageNumber - 1) * limitNumber;

  const filter = { isActive: true };
  if (targetType) filter.targetType = targetType;
  if (targetId) filter.targetId = targetId;

  const [items, total] = await Promise.all([
    Review.find(filter)
      .populate("user", "fullName avatar")
      .sort("-createdAt")
      .skip(skip)
      .limit(limitNumber),
    Review.countDocuments(filter),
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

export const updateReview = async (id, payload, currentUser) => {
  const review = await Review.findById(id);

  if (!review) {
    throw new ApiError(404, "Review not found");
  }

  const isOwner = review.user.toString() === currentUser.userId.toString();
  const isAdmin = currentUser.role === "admin";

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, "You are not authorized to update this review");
  }

  if (payload.rating !== undefined) review.rating = payload.rating;
  if (payload.comment !== undefined) review.comment = payload.comment;

  await review.save();
  await recalculateTargetRating(review.targetType, review.targetId);

  return review;
};

export const deleteReview = async (id, currentUser) => {
  const review = await Review.findById(id);

  if (!review) {
    throw new ApiError(404, "Review not found");
  }

  const isOwner = review.user.toString() === currentUser.userId.toString();
  const isAdmin = currentUser.role === "admin";

  if (!isOwner && !isAdmin) {
    throw new ApiError(403, "You are not authorized to delete this review");
  }

  review.isActive = false;
  await review.save();
  await recalculateTargetRating(review.targetType, review.targetId);

  return { deleted: true };
};
