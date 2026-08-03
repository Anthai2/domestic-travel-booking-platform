import User from "../user/user.model.js";
import Accommodation from "../accommodation/accommodation.model.js";
import RoomType from "../roomType/roomType.model.js";
import Booking from "../booking/booking.model.js";
import Attraction from "../attraction/attraction.model.js";
import AttractionBooking from "../attractionBooking/attractionBooking.model.js";
import Review from "../review/review.model.js";

export const getDashboardSummary = async (currentUser) => {
  const isAdmin = currentUser.role === "admin";
  const providerFilter = isAdmin ? {} : { provider: currentUser.userId };

  const [
    totalUsers,
    totalAccommodations,
    totalRoomTypes,
    totalAttractions,
    totalReviews,
    recentAccommodations,
    recentAttractions,
  ] = await Promise.all([
    isAdmin ? User.countDocuments() : Promise.resolve(0),
    Accommodation.countDocuments(providerFilter),
    RoomType.countDocuments(isAdmin ? {} : { provider: currentUser.userId }),
    Attraction.countDocuments(providerFilter),
    isAdmin
      ? Review.countDocuments({ isActive: true })
      : Review.countDocuments({
          isActive: true,
          targetId: {
            $in: [
              ...(await Accommodation.find({ provider: currentUser.userId }).distinct("_id")),
              ...(await Attraction.find({ provider: currentUser.userId }).distinct("_id")),
            ],
          },
        }),
    Accommodation.find(providerFilter).sort("-createdAt").limit(5),
    Attraction.find(providerFilter).sort("-createdAt").limit(5),
  ]);

  const accommodationIds = await Accommodation.find(providerFilter).distinct("_id");
  const attractionIds = await Attraction.find(providerFilter).distinct("_id");
  const roomTypeIds = await RoomType.find(
    isAdmin ? {} : { provider: currentUser.userId },
  ).distinct("_id");

  const [roomBookingCount, attractionBookingCount, pendingRoomBookings, pendingAttractionBookings, recentRoomBookings, recentAttractionBookings] = await Promise.all([
    Booking.countDocuments(isAdmin ? {} : { accommodation: { $in: accommodationIds } }),
    AttractionBooking.countDocuments(
      isAdmin ? {} : { attraction: { $in: attractionIds } },
    ),
    Booking.countDocuments(
      isAdmin
        ? { bookingStatus: "pending" }
        : { accommodation: { $in: accommodationIds }, bookingStatus: "pending" },
    ),
    AttractionBooking.countDocuments(
      isAdmin
        ? { bookingStatus: "pending" }
        : { attraction: { $in: attractionIds }, bookingStatus: "pending" },
    ),
    Booking.find(isAdmin ? {} : { accommodation: { $in: accommodationIds } })
      .populate("accommodation", "name")
      .populate("roomType", "name")
      .sort("-createdAt")
      .limit(5),
    AttractionBooking.find(isAdmin ? {} : { attraction: { $in: attractionIds } })
      .populate("attraction", "name")
      .sort("-createdAt")
      .limit(5),
  ]);

  return {
    stats: {
      totalUsers,
      totalAccommodations,
      totalRoomTypes,
      totalAttractions,
      roomBookingCount,
      attractionBookingCount,
      totalReviews,
      pendingRoomBookings,
      pendingAttractionBookings,
    },
    recent: {
      accommodations: recentAccommodations,
      attractions: recentAttractions,
      roomBookings: recentRoomBookings,
      attractionBookings: recentAttractionBookings,
    },
  };
};