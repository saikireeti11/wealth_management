import cors from 'cors';
import crypto from 'crypto';
import express, { NextFunction, Request, Response } from 'express';
import helmet from 'helmet';
import { env } from '../config/env';
import { HTTP_STATUS } from '../constants/httpStatus';
import { errorMiddleware, notFound } from '../middleware/error.middleware';
import { mfHoldings, mfSips, mfTotalValue, mfTransactions } from '../models/marketData.model';
import { ApiError } from '../utils/ApiError';
import { asyncHandler } from '../utils/asyncHandler';

function hmacAuth(req: Request, _res: Response, next: NextFunction): void {
  const apiKey = req.header('x-api-key');
  const timestamp = req.header('x-timestamp');
  const signature = req.header('x-signature');

  if (apiKey !== env.mfServiceApiKey || !timestamp || !signature) {
    next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid MF service credentials'));
    return;
  }

  const drift = Math.abs(Date.now() - Number(timestamp));
  if (Number.isNaN(drift) || drift > 300000) {
    next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Expired MF service request'));
    return;
  }

  const expected = crypto.createHmac('sha256', env.mfServiceHmacSecret).update(`${req.method}:${req.path}:${timestamp}`).digest('hex');
  const signaturesMatch = signature.length === expected.length && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));

  if (!signaturesMatch) {
    next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid MF service signature'));
    return;
  }

  next();
}

export const createMfApp = () => {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.status(HTTP_STATUS.OK).json({ status: 'ok', service: 'mf-service' });
  });

  app.get(
    '/api/internal/customers/:customerRef/portfolio',
    hmacAuth,
    asyncHandler(async (req, res) => {
      const customerRef = req.params.customerRef;
      const [holdings, transactions, sips, totalValue] = await Promise.all([
        mfHoldings(customerRef),
        mfTransactions(customerRef),
        mfSips(customerRef),
        mfTotalValue(customerRef)
      ]);

      res.status(HTTP_STATUS.OK).json({ holdings, transactions, sips, totalValue });
    })
  );

  app.use(notFound);
  app.use(errorMiddleware);

  return app;
};
