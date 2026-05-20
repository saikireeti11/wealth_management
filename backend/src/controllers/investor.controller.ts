import { Request, Response } from 'express';
import { z } from 'zod';
import { withTransaction } from '../config/db';
import { HTTP_STATUS } from '../constants/httpStatus';
import { insertAuditLog } from '../models/audit.model';
import { findInvestor, saveInvestorMapping } from '../models/investor.model';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';

export const mapInvestorSchema = z.object({
  body: z
    .object({
      unifiedInvestorId: z.string().min(3).max(30),
      equityInvestorId: z.string().max(30).optional(),
      mfCustomerId: z.string().max(30).optional()
    })
    .refine((value) => value.equityInvestorId || value.mfCustomerId, {
      message: 'At least one downstream identity is required'
    })
});

export const mapIdentity = async (req: Request, res: Response): Promise<void> => {
  const investor = await findInvestor(req.body.unifiedInvestorId);
  if (!investor) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Unified investor not found');
  }

  const mapping = await withTransaction(async (client) => {
    const savedMapping = await saveInvestorMapping(client, req.body);

    await insertAuditLog(client, {
      userId: req.user?.id,
      action: 'INVESTOR_IDENTITY_MAPPED',
      entityType: 'investor_identity_mapping',
      entityId: String(savedMapping.id),
      metadata: req.body
    });

    return savedMapping;
  });

  res.status(HTTP_STATUS.OK).json(new ApiResponse(mapping, 'Investor identity mapped'));
};
