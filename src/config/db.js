import mongoose from "mongoose";
import env from "./env.js";

const connectDB = async () => {
  try {
    console.log("Connecting to MongoDB URI:", env.mongodbUri);
    await mongoose.connect(env.mongodbUri);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    throw error;
  }
};

export default connectDB;
