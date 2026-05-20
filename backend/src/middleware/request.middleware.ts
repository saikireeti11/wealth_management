import { NextFunction, Request, Response } from "express";
import crypto from "crypto";
export const attachRequestId = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  req.requestId = crypto.randomUUID();
  res.setHeader("x-request-id", req.requestId);
  next();
};
