import { engine } from "express-handlebars";
import path from "path";

const setupViewEngine = (app) => {
  app.engine(
    "hbs",
    engine({
      extname: ".hbs",
      defaultLayout: "main",
      layoutsDir: path.join(process.cwd(), "src/views/layouts"),
    }),
  );

  app.set("view engine", "hbs");
  app.set("views", path.join(process.cwd(), "src/views"));
};

export default setupViewEngine;
