import { NextFunction, Request, Response } from 'express';
import { HTTP_STATUS } from '../constants/httpStatus';
import { ApiError } from '../utils/ApiError';
import { logger } from '../utils/logger';

export function notFound(req: Request, _res: Response, next: NextFunction): void {
  next(new ApiError(HTTP_STATUS.NOT_FOUND, `Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorMiddleware(error: Error, req: Request, res: Response, _next: NextFunction): void {
  const statusCode = error instanceof ApiError ? error.statusCode : HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const details = error instanceof ApiError ? error.details : undefined;

  logger.error(error.message, {
    requestId: req.requestId,
    path: req.originalUrl,
    method: req.method,
    stack: error.stack
  });

  res.status(statusCode).json({
    success: false,
    message: error.message || 'Internal server error',
    ...(details ? { details } : {})
  });
}
