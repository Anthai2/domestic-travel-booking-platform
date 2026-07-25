import mongoose from "mongoose";
import env from "./env.js";

// const pool = await mongoose.createConnection(env.mongodbUri, {
//   useNewUrlParser: true,
//   useUnifiedTopology: true,
//   connectionLimit: 10,
//   waitForConnections: true,
//   queueLimit: 50,
//   connectTimeout: 10000,
// });

const connectDB = async () => {
  try {
    console.log("Connecting to MongoDB URI:", env.mongodbUri);
    await mongoose.connect(env.mongodbUri, {});
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    throw error;
  }
};

export default connectDB;
