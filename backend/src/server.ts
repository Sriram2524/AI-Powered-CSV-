import express from "express";
import cors from "cors";
import { env } from "./config/env";
import importRoutes from "./routes/importRoutes";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { logger } from "./utils/logger";

const app = express();

app.use(
  cors({
    origin: env.corsOrigin,
  })
);
app.use(express.json());

app.use("/api", importRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, () => {
  logger.info(`GrowEasy CSV Importer backend running on port ${env.port} (${env.nodeEnv})`);
});

export default app;