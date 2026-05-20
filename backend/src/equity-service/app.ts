import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import helmet from "helmet";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { HTTP_STATUS } from "../constants/httpStatus";
import { errorMiddleware, notFound } from "../middleware/error.middleware";
import {
  equityHoldings,
  equityTotalValue,
  equityTransactions,
} from "../models/marketData.model";
import { ApiError } from "../utils/ApiError";
import { asyncHandler } from "../utils/asyncHandler";

function internalAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    next(
      new ApiError(HTTP_STATUS.UNAUTHORIZED, "Missing equity service token"),
    );
    return;
  }

  try {
    jwt.verify(token, env.equityServiceJwtSecret);
    next();
  } catch {
    next(
      new ApiError(HTTP_STATUS.UNAUTHORIZED, "Invalid equity service token"),
    );
  }
}

export const createEquityApp = () => {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res
      .status(HTTP_STATUS.OK)
      .json({ status: "ok", service: "equity-service" });
  });

  app.get(
    "/api/internal/investors/:investorId/portfolio",
    internalAuth,
    asyncHandler(async (req, res) => {
      const investorId = req.params.investorId;
      const [holdings, transactions, totalValue] = await Promise.all([
        equityHoldings(investorId),
        equityTransactions(investorId),
        equityTotalValue(investorId),
      ]);

      res.status(HTTP_STATUS.OK).json({ holdings, transactions, totalValue });
    }),
  );

  app.use(notFound);
  app.use(errorMiddleware);

  return app;
};
