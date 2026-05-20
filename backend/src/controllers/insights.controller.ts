import { Request, Response } from 'express';
import { HTTP_STATUS } from '../constants/httpStatus';
import { inactiveInvestors } from '../models/investor.model';
import { sipFailures } from '../models/marketData.model';
import { ApiResponse } from '../utils/ApiResponse';

export const getSipFailures = async (req: Request, res: Response): Promise<void> => {
  const daysOverdue = Number(req.query.daysOverdue ?? 3);
  res.status(HTTP_STATUS.OK).json(new ApiResponse(await sipFailures(daysOverdue)));
};

export const getInactiveInvestors = async (req: Request, res: Response): Promise<void> => {
  const days = Number(req.query.days ?? 90);
  res.status(HTTP_STATUS.OK).json(new ApiResponse(await inactiveInvestors(days)));
};
