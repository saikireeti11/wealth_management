import crypto from 'crypto';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env';
import { HTTP_STATUS } from '../constants/httpStatus';
import { findInvestor, findInvestorMapping } from '../models/investor.model';
import { realEstateValueTotal, rentalIncomeTotal } from '../models/realEstate.model';
import { ApiResponse } from '../utils/ApiResponse';
import { ResilientHttpClient } from '../utils/httpClient';

type ServiceResult<T> = { ok: true; data: T } | { ok: false; error: string; data: T };

type EquityPortfolio = {
  holdings: unknown[];
  transactions: unknown[];
  totalValue: number;
};

type MutualFundPortfolio = {
  holdings: unknown[];
  transactions: unknown[];
  sips: unknown[];
  totalValue: number;
};

export const investorIdParamSchema = z.object({
  params: z.object({
    investorId: z.string().min(3).max(30)
  })
});

const equityClient = new ResilientHttpClient(env.equityServiceUrl);
const mutualFundClient = new ResilientHttpClient(env.mfServiceUrl);

function failed<T>(message: string, data: T): ServiceResult<T> {
  return { ok: false, error: message, data };
}

function mfHeaders(path: string): Record<string, string> {
  const timestamp = Date.now().toString();
  const signature = crypto.createHmac('sha256', env.mfServiceHmacSecret).update(`GET:${path}:${timestamp}`).digest('hex');

  return {
    'x-api-key': env.mfServiceApiKey,
    'x-timestamp': timestamp,
    'x-signature': signature
  };
}

async function getEquityPortfolio(equityInvestorId?: string | null): Promise<ServiceResult<EquityPortfolio>> {
  const emptyPortfolio = { holdings: [], transactions: [], totalValue: 0 };

  if (!equityInvestorId) {
    return failed('Missing equity identity mapping', emptyPortfolio);
  }

  const token = jwt.sign({ sub: equityInvestorId, scope: 'internal' }, env.equityServiceJwtSecret, { expiresIn: '2m' });

  try {
    const data = await equityClient.get<EquityPortfolio>(`/api/internal/investors/${equityInvestorId}/portfolio`, {
      Authorization: `Bearer ${token}`
    });

    return { ok: true, data };
  } catch (error) {
    return failed(error instanceof Error ? error.message : 'Equity service failed', emptyPortfolio);
  }
}

async function getMutualFundPortfolio(customerId?: string | null): Promise<ServiceResult<MutualFundPortfolio>> {
  const emptyPortfolio = { holdings: [], transactions: [], sips: [], totalValue: 0 };

  if (!customerId) {
    return failed('Missing mutual fund identity mapping', emptyPortfolio);
  }

  const path = `/api/internal/customers/${customerId}/portfolio`;

  try {
    const data = await mutualFundClient.get<MutualFundPortfolio>(path, mfHeaders(path));
    return { ok: true, data };
  } catch (error) {
    return failed(error instanceof Error ? error.message : 'Mutual fund service failed', emptyPortfolio);
  }
}

export const getPortfolio = async (req: Request, res: Response): Promise<void> => {
  const unifiedInvestorId = req.params.investorId;
  const [investor, mapping] = await Promise.all([findInvestor(unifiedInvestorId), findInvestorMapping(unifiedInvestorId)]);

  const [equity, mutualFunds, realEstateValue, rentalIncome] = await Promise.all([
    getEquityPortfolio(mapping?.equity_investor_id),
    getMutualFundPortfolio(mapping?.mf_customer_id),
    realEstateValueTotal(unifiedInvestorId),
    rentalIncomeTotal(unifiedInvestorId)
  ]);

  const equityValue = equity.data.totalValue;
  const mutualFundValue = mutualFunds.data.totalValue;
  const totalWealth = equityValue + mutualFundValue + realEstateValue;

  const data = {
    investor,
    mapping,
    summary: {
      unifiedInvestorId,
      totalWealth,
      assetAllocation: {
        EQUITY: totalWealth ? Number(((equityValue / totalWealth) * 100).toFixed(2)) : 0,
        MUTUAL_FUND: totalWealth ? Number(((mutualFundValue / totalWealth) * 100).toFixed(2)) : 0,
        REAL_ESTATE: totalWealth ? Number(((realEstateValue / totalWealth) * 100).toFixed(2)) : 0
      },
      rentalIncome
    },
    assets: {
      equity,
      mutualFunds,
      realEstate: { totalValue: realEstateValue, rentalIncome }
    },
    partial: !equity.ok || !mutualFunds.ok
  };

  res.status(HTTP_STATUS.OK).json(new ApiResponse(data, data.partial ? 'Partial portfolio returned' : 'Portfolio loaded'));
};
