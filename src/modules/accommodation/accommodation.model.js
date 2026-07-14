import mongoose from "mongoose";

const accommodationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Accommodation name is required"],
      trim: true,
      minlength: [3, "Accommodation name must be at least 3 characters long"],
      maxlength: [
        100,
        "Accommodation name must be at most 100 characters long",
      ],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters long"],
      maxlength: [200, "Description must be at most 200 characters long"],
    },
    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true,
    },
    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
    },
    province: {
      type: String,
      required: [true, "Province is required"],
      trim: true,
    },
    pricePerNight: {
      type: Number,
      required: [true, "Price per night is required"],
      min: [0, "Price per night must be greater than or equal to 0"],
    },
    images: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["available", "unavailable"],
      default: "available",
    },
    provider: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Provider is required"],
    },
  },
  {
    timestamps: true,
  },
);

// Thêm Index để tối ưu truy vấn
accommodationSchema.index({ provider: 1 });
accommodationSchema.index({ province: 1, status: 1 });
accommodationSchema.index({ city: 1 });
accommodationSchema.index({ createdAt: -1 });

const Accommodation = mongoose.model("Accommodation", accommodationSchema);

export default Accommodation;
