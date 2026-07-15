//tạo Express app
//gắn middleware
//khai báo routes
//export app

import express from "express";
import morgan from "morgan";
import routes from "./routes/index.js";
import notFoundMiddleware from "./middlewares/notFound.middleware.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import path from "path";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Server is running",
  });
});

app.use("/api", routes);
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
