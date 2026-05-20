import { Request, Response } from 'express';
import { z } from 'zod';
import { withTransaction } from '../config/db';
import { HTTP_STATUS } from '../constants/httpStatus';
import { insertAuditLog } from '../models/audit.model';
import {
  addRental,
  addValuation,
  createProperty,
  deleteProperty,
  findProperty,
  listProperties,
  listRentals,
  listValuations,
  PropertyInput,
  PropertyStatus,
  PropertyUpdate,
  updateProperty
} from '../models/realEstate.model';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { toPagination } from '../utils/pagination';

export const idParamSchema = z.object({
  params: z.object({ id: z.coerce.number().int().positive() })
});

const propertyStatus = z.enum(['ACTIVE', 'SOLD', 'INACTIVE']);

export const createPropertySchema = z.object({
  body: z.object({
    unifiedInvestorId: z.string().min(3).max(30),
    propertyName: z.string().min(2).max(100),
    propertyType: z.string().max(50).optional(),
    address: z.string().optional(),
    city: z.string().max(50).optional(),
    state: z.string().max(50).optional(),
    country: z.string().max(50).optional(),
    purchasePrice: z.number().nonnegative(),
    currentMarketValue: z.number().nonnegative(),
    purchaseDate: z.string().optional(),
    ownershipPercentage: z.number().min(0).max(100).default(100),
    monthlyRentalIncome: z.number().nonnegative().default(0),
    status: propertyStatus.default('ACTIVE')
  })
});

export const updatePropertySchema = z.object({
  params: idParamSchema.shape.params,
  body: createPropertySchema.shape.body.partial().omit({ unifiedInvestorId: true })
});

export const createValuationSchema = z.object({
  params: idParamSchema.shape.params,
  body: z.object({
    valuationAmount: z.number().positive(),
    valuationDate: z.string(),
    valuationSource: z.string().max(100).optional(),
    notes: z.string().optional()
  })
});

export const createRentalSchema = z.object({
  params: idParamSchema.shape.params,
  body: z.object({
    amount: z.number().positive(),
    receivedDate: z.string(),
    paymentStatus: z.enum(['RECEIVED', 'PENDING', 'FAILED']).default('RECEIVED'),
    tenantName: z.string().max(100).optional(),
    notes: z.string().optional()
  })
});

function toPropertyInput(body: Record<string, unknown>): PropertyInput {
  return {
    unified_investor_id: body.unifiedInvestorId as string,
    property_name: body.propertyName as string,
    property_type: (body.propertyType as string | undefined) ?? null,
    address: (body.address as string | undefined) ?? null,
    city: (body.city as string | undefined) ?? null,
    state: (body.state as string | undefined) ?? null,
    country: (body.country as string | undefined) ?? null,
    purchase_price: String(body.purchasePrice),
    current_market_value: String(body.currentMarketValue),
    purchase_date: (body.purchaseDate as string | undefined) ?? null,
    ownership_percentage: String(body.ownershipPercentage ?? 100),
    monthly_rental_income: String(body.monthlyRentalIncome ?? 0),
    status: (body.status as PropertyStatus) ?? 'ACTIVE'
  };
}

function toPropertyUpdate(body: Record<string, unknown>): PropertyUpdate {
  return {
    property_name: body.propertyName as string | undefined,
    property_type: body.propertyType as string | undefined,
    address: body.address as string | undefined,
    city: body.city as string | undefined,
    state: body.state as string | undefined,
    country: body.country as string | undefined,
    purchase_price: body.purchasePrice === undefined ? undefined : String(body.purchasePrice),
    current_market_value: body.currentMarketValue === undefined ? undefined : String(body.currentMarketValue),
    purchase_date: body.purchaseDate as string | undefined,
    ownership_percentage: body.ownershipPercentage === undefined ? undefined : String(body.ownershipPercentage),
    monthly_rental_income: body.monthlyRentalIncome === undefined ? undefined : String(body.monthlyRentalIncome),
    status: body.status as PropertyStatus | undefined
  };
}

export const listRealEstate = async (req: Request, res: Response): Promise<void> => {
  const { page, limit, offset } = toPagination(req.query as { page?: string; limit?: string });
  const result = await listProperties({
    unifiedInvestorId: req.query.unifiedInvestorId as string | undefined,
    status: req.query.status as string | undefined,
    limit,
    offset
  });

  res.status(HTTP_STATUS.OK).json(new ApiResponse({ data: result.rows, pagination: { page, limit, total: result.total } }));
};

export const getRealEstate = async (req: Request, res: Response): Promise<void> => {
  const property = await findProperty(Number(req.params.id));
  if (!property) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Property not found');
  }

  res.status(HTTP_STATUS.OK).json(new ApiResponse(property));
};

export const createRealEstate = async (req: Request, res: Response): Promise<void> => {
  const property = await withTransaction(async (client) => {
    const created = await createProperty(client, toPropertyInput(req.body));
    await insertAuditLog(client, {
      userId: req.user?.id,
      action: 'PROPERTY_CREATED',
      entityType: 'real_estate_properties',
      entityId: String(created.id),
      metadata: created
    });

    return created;
  });

  res.status(HTTP_STATUS.CREATED).json(new ApiResponse(property, 'Property created'));
};

export const updateRealEstate = async (req: Request, res: Response): Promise<void> => {
  const property = await withTransaction(async (client) => {
    const updated = await updateProperty(client, Number(req.params.id), toPropertyUpdate(req.body));
    if (!updated) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Property not found');
    }

    await insertAuditLog(client, {
      userId: req.user?.id,
      action: 'PROPERTY_UPDATED',
      entityType: 'real_estate_properties',
      entityId: req.params.id,
      metadata: req.body
    });

    return updated;
  });

  res.status(HTTP_STATUS.OK).json(new ApiResponse(property, 'Property updated'));
};

export const removeRealEstate = async (req: Request, res: Response): Promise<void> => {
  await withTransaction(async (client) => {
    const deleted = await deleteProperty(client, Number(req.params.id));
    if (!deleted) {
      throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Property not found');
    }

    await insertAuditLog(client, {
      userId: req.user?.id,
      action: 'PROPERTY_DELETED',
      entityType: 'real_estate_properties',
      entityId: req.params.id
    });
  });

  res.status(HTTP_STATUS.NO_CONTENT).send();
};

export const getValuations = async (req: Request, res: Response): Promise<void> => {
  res.status(HTTP_STATUS.OK).json(new ApiResponse(await listValuations(Number(req.params.id))));
};

export const createValuation = async (req: Request, res: Response): Promise<void> => {
  const valuation = await withTransaction(async (client) => {
    const row = await addValuation(client, Number(req.params.id), req.body);
    await insertAuditLog(client, {
      userId: req.user?.id,
      action: 'PROPERTY_VALUATION_ADDED',
      entityType: 'property_valuation_history',
      entityId: String(row.id),
      metadata: req.body
    });

    return row;
  });

  res.status(HTTP_STATUS.CREATED).json(new ApiResponse(valuation, 'Valuation added'));
};

export const getRentals = async (req: Request, res: Response): Promise<void> => {
  res.status(HTTP_STATUS.OK).json(new ApiResponse(await listRentals(Number(req.params.id))));
};

export const createRental = async (req: Request, res: Response): Promise<void> => {
  const rental = await withTransaction(async (client) => {
    const row = await addRental(client, Number(req.params.id), req.body);
    await insertAuditLog(client, {
      userId: req.user?.id,
      action: 'RENTAL_INCOME_ADDED',
      entityType: 'rental_income_transactions',
      entityId: String(row.id),
      metadata: req.body
    });

    return row;
  });

  res.status(HTTP_STATUS.CREATED).json(new ApiResponse(rental, 'Rental income added'));
};
