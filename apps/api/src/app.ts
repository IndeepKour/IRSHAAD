import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import routes from "./routes/index.js";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";
import { UPLOADS_DIR } from "./config/uploads.js";

const app = express();

app.use(
  helmet({
    // Uploaded chat images are served from the API origin (port 5000)
    // and displayed on the web origin (port 3000).
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));

app.use(
  "/uploads",
  express.static(UPLOADS_DIR, {
    maxAge: "7d",
    fallthrough: false,
  })
);

app.use("/api/v1", routes);

app.use(notFound);
app.use(errorHandler);

export default app;