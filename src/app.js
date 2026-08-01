import express from "express";
import morgan from "morgan";
import path from "path";
import routes from "./routes/index.js";
import webRoutes from "./routes/web.route.js";
import setupViewEngine from "./config/viewEngine.js";
import notFoundMiddleware from "./middlewares/notFound.middleware.js";
import errorMiddleware from "./middlewares/error.middleware.js";

const app = express();

setupViewEngine(app);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.use(express.static(path.join(process.cwd(), "public")));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use("/", webRoutes);
app.use("/api", routes);
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
