import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { query } from "../config/db";
import { env } from "../config/env";
import { HTTP_STATUS } from "../constants/httpStatus";
import { errorMiddleware, notFound } from "../middleware/error.middleware";
import { attachRequestId } from "../middleware/request.middleware";
import auditRoutes from "../routes/audit.routes";
import authRoutes from "../routes/auth.routes";
import insightsRoutes from "../routes/insights.routes";
import investorRoutes from "../routes/investor.routes";
import portfolioRoutes from "../routes/portfolio.routes";
import platformRoutes from "../routes/platform.routes";
import realEstateRoutes from "../routes/realEstate.routes";

export const createMainApp = () => {
  const app = express();

  app.use(helmet());
  const allowedOrigins = env.corsOrigin
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.use(
    cors({
      origin: env.corsOrigin === "*" ? true : allowedOrigins,
      credentials: true,
      allowedHeaders: ["Content-Type", "Authorization", "x-trace-id"],
      methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(attachRequestId);
  app.use(morgan("combined"));

  app.get("/health", (_req, res) =>
    res.status(HTTP_STATUS.OK).json({ status: "ok", service: "main-server" }),
  );

  app.get("/health/db", async (_req, res, next) => {
    try {
      const result = await query<{ now: string }>("SELECT NOW() AS now");
      res
        .status(HTTP_STATUS.OK)
        .json({ status: "ok", database: "connected", now: result.rows[0].now });
    } catch (error) {
      next(error);
    }
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/portfolio", portfolioRoutes);
  app.use("/api/investors", investorRoutes);
  app.use("/api/real-estate", realEstateRoutes);
  app.use("/api/audit-logs", auditRoutes);
  app.use("/api/insights", insightsRoutes);
  app.use("/api", platformRoutes);

  app.use(notFound);
  app.use(errorMiddleware);
  return app;
};
