import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    targetType: {
      type: String,
      enum: ["accommodation", "attraction"],
      required: [true, "Target type is required"],
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, "Target ID is required"],
    },
    bookingType: {
      type: String,
      enum: ["room", "attraction"],
      required: [true, "Booking type is required"],
    },
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, "Booking ID is required"],
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating must be at most 5"],
    },
    comment: {
      type: String,
      trim: true,
      default: "",
      maxlength: [1000, "Comment must be at most 1000 characters long"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

reviewSchema.index({ targetType: 1, targetId: 1 });
reviewSchema.index({ user: 1, bookingId: 1 }, { unique: true });

const Review = mongoose.model("Review", reviewSchema);

export default Review;
