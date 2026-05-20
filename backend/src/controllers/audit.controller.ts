import { Request, Response } from 'express';
import { HTTP_STATUS } from '../constants/httpStatus';
import { listAuditLogs } from '../models/audit.model';
import { ApiResponse } from '../utils/ApiResponse';

export const listAudit = async (req: Request, res: Response): Promise<void> => {
  const logs = await listAuditLogs(req.query as { page?: string; limit?: string; entityType?: string });
  res.status(HTTP_STATUS.OK).json(new ApiResponse(logs));
};
