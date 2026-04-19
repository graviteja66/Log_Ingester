import compression from "compression";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pinoHttp from "pino-http";
import { elasticClient, logsIndex } from "./config/elastic.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { logRouter } from "./routes/logRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(
    helmet({
      contentSecurityPolicy: false
    })
  );
  app.use(cors());
  app.use(compression());
  app.use(
    pinoHttp({
      logger,
      autoLogging: env.nodeEnv !== "test"
    })
  );
  app.use(express.json({ limit: "10mb" }));

  app.get("/health", async (req, res) => {
    const elasticsearch = await elasticClient.cluster.health({
      index: logsIndex,
      timeout: "2s"
    });

    res.json({
      success: true,
      service: "log-ingestor-api",
      elasticsearch: {
        status: elasticsearch.status,
        index: logsIndex
      }
    });
  });

  app.use("/logs", logRouter);

  const frontendDist = path.resolve(__dirname, "../../frontend/dist");
  app.use(express.static(frontendDist));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/logs") || req.path.startsWith("/health")) {
      next();
      return;
    }

    res.sendFile(path.join(frontendDist, "index.html"), (error) => {
      if (error) {
        next();
      }
    });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
