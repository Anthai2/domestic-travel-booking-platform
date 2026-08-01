import mongoose from "mongoose";

const attractionBookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    attraction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Attraction",
      required: [true, "Attraction is required"],
    },
    useDate: {
      type: Date,
      required: [true, "Use date is required"],
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1"],
    },
    totalPrice: {
      type: Number,
      required: [true, "Total price is required"],
      min: [0, "Total price must be greater than or equal to 0"],
    },
    bookingStatus: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled"],
      default: "pending",
    },
    note: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

attractionBookingSchema.index({ attraction: 1, useDate: 1 });
attractionBookingSchema.index({ user: 1 });
attractionBookingSchema.index({ bookingStatus: 1 });

const AttractionBooking = mongoose.model(
  "AttractionBooking",
  attractionBookingSchema,
);

export default AttractionBooking;
