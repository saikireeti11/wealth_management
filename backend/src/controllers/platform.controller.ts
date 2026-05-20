import axios from 'axios';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { query, withTransaction } from '../config/db';
import { env } from '../config/env';
import { HTTP_STATUS } from '../constants/httpStatus';
import { ROLES } from '../constants/roles';
import { findInvestorMapping, inactiveInvestors } from '../models/investor.model';
import {
  equityHoldings,
  equityTotalValue,
  equityTransactions,
  mfHoldings,
  mfSips,
  mfTotalValue,
  mfTransactions,
  sipFailures
} from '../models/marketData.model';
import { rentalIncomeTotal, realEstateValueTotal } from '../models/realEstate.model';
import { ApiResponse } from '../utils/ApiResponse';
import { toPagination } from '../utils/pagination';

const permissions = [
  'USERS_READ',
  'USERS_WRITE',
  'ROLES_READ',
  'ROLES_WRITE',
  'INVESTORS_READ',
  'INVESTORS_WRITE',
  'PROPERTIES_READ',
  'PROPERTIES_WRITE',
  'AUDIT_READ',
  'OPERATIONS_READ'
];

const rolePermissions = new Map<number, string[]>();
const cache = new Map<string, unknown>();
const notifications: Array<{ id: number; title: string; message: string; read: boolean; createdAt: string }> = [];
const failedRequests: Array<{ id: number; service: string; path: string; status: string; createdAt: string }> = [];

function send(res: Response, data: unknown, message = 'Operation successful', status: number = HTTP_STATUS.OK) {
  res.status(status).json(new ApiResponse(data, message));
}

function pagination(req: Request) {
  return toPagination(req.query as { page?: string; limit?: string });
}

async function paginatedQuery(req: Request, countSql: string, dataSql: string, params: unknown[] = []) {
  const { page, limit, offset } = pagination(req);
  const count = await query<{ count: string }>(countSql, params);
  const rows = await query(dataSql, [...params, limit, offset]);
  return { data: rows.rows, pagination: { page, limit, total: Number(count.rows[0].count) } };
}

export async function logoutUser(_req: Request, res: Response) {
  send(res, null, 'Logged out successfully');
}

export async function createUser(req: Request, res: Response) {
  const password = req.body.password ?? 'Password@123';
  const passwordHash = await bcrypt.hash(password, 12);
  const result = await query(
    `INSERT INTO users (name, email, password)
     VALUES ($1, $2, $3)
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
     RETURNING user_id AS id, name, email, created_at`,
    [req.body.name ?? req.body.fullName, req.body.email, passwordHash]
  );
  send(res, result.rows[0], 'User created', HTTP_STATUS.CREATED);
}

export async function getUsers(req: Request, res: Response) {
  const data = await paginatedQuery(
    req,
    'SELECT COUNT(*) FROM users',
    'SELECT user_id AS id, name, email, created_at FROM users ORDER BY user_id DESC LIMIT $1 OFFSET $2'
  );
  send(res, data);
}

export async function getUserById(req: Request, res: Response) {
  const result = await query('SELECT user_id AS id, name, email, created_at FROM users WHERE user_id = $1', [req.params.id]);
  send(res, result.rows[0] ?? null);
}

export async function updateUser(req: Request, res: Response) {
  const result = await query(
    `UPDATE users
        SET name = COALESCE($1, name),
            email = COALESCE($2, email)
      WHERE user_id = $3
      RETURNING user_id AS id, name, email, created_at`,
    [req.body.name ?? req.body.fullName ?? null, req.body.email ?? null, req.params.id]
  );
  send(res, result.rows[0] ?? null, 'User updated');
}

export async function deleteUser(req: Request, res: Response) {
  await query('DELETE FROM users WHERE user_id = $1', [req.params.id]);
  send(res, null, 'User deleted');
}

export async function getRoles(_req: Request, res: Response) {
  const result = await query('SELECT * FROM roles ORDER BY id');
  send(res, result.rows);
}

export async function createRole(req: Request, res: Response) {
  const result = await query(
    `INSERT INTO roles (name, description)
     VALUES ($1, $2)
     ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description
     RETURNING *`,
    [req.body.name, req.body.description ?? null]
  );
  send(res, result.rows[0], 'Role created', HTTP_STATUS.CREATED);
}

export async function getRoleById(req: Request, res: Response) {
  const result = await query('SELECT * FROM roles WHERE id = $1', [req.params.id]);
  send(res, result.rows[0] ?? null);
}

export async function updateRole(req: Request, res: Response) {
  const result = await query('UPDATE roles SET name = COALESCE($1, name), description = COALESCE($2, description) WHERE id = $3 RETURNING *', [
    req.body.name ?? null,
    req.body.description ?? null,
    req.params.id
  ]);
  send(res, result.rows[0] ?? null, 'Role updated');
}

export async function deleteRole(req: Request, res: Response) {
  await query('DELETE FROM roles WHERE id = $1', [req.params.id]);
  send(res, null, 'Role deleted');
}

export async function assignPermissions(req: Request, res: Response) {
  const selected = Array.isArray(req.body.permissions) ? req.body.permissions : [];
  rolePermissions.set(Number(req.params.id), selected);
  send(res, { roleId: Number(req.params.id), permissions: selected }, 'Permissions assigned');
}

export async function getRolePermissions(req: Request, res: Response) {
  send(res, { roleId: Number(req.params.id), permissions: rolePermissions.get(Number(req.params.id)) ?? [] });
}

export async function getPermissions(_req: Request, res: Response) {
  send(res, permissions);
}

export async function createInvestor(req: Request, res: Response) {
  const result = await query(
    `INSERT INTO unified_investors (unified_investor_id, full_name, pan_number, email, phone)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (unified_investor_id) DO UPDATE SET
       full_name = EXCLUDED.full_name,
       pan_number = COALESCE(EXCLUDED.pan_number, unified_investors.pan_number),
       email = COALESCE(EXCLUDED.email, unified_investors.email),
       phone = COALESCE(EXCLUDED.phone, unified_investors.phone)
     RETURNING *`,
    [req.body.unifiedInvestorId, req.body.fullName, req.body.panNumber ?? null, req.body.email ?? null, req.body.phone ?? null]
  );
  send(res, result.rows[0], 'Investor created', HTTP_STATUS.CREATED);
}

export async function getInvestors(req: Request, res: Response) {
  const search = String(req.query.search ?? '');
  const params = search ? [`%${search}%`] : [];
  const where = search ? 'WHERE full_name ILIKE $1 OR unified_investor_id ILIKE $1 OR COALESCE(email, \'\') ILIKE $1' : '';
  const { page, limit, offset } = pagination(req);
  const count = await query<{ count: string }>(`SELECT COUNT(*) FROM unified_investors ${where}`, params);
  const rows = await query(`SELECT * FROM unified_investors ${where} ORDER BY id DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`, [
    ...params,
    limit,
    offset
  ]);
  send(res, { data: rows.rows, pagination: { page, limit, total: Number(count.rows[0].count) } });
}

export async function getInvestorById(req: Request, res: Response) {
  const result = await query('SELECT * FROM unified_investors WHERE unified_investor_id = $1 OR id::text = $1', [req.params.id]);
  send(res, result.rows[0] ?? null);
}

export async function updateInvestor(req: Request, res: Response) {
  const result = await query(
    `UPDATE unified_investors
        SET full_name = COALESCE($1, full_name),
            pan_number = COALESCE($2, pan_number),
            email = COALESCE($3, email),
            phone = COALESCE($4, phone)
      WHERE unified_investor_id = $5 OR id::text = $5
      RETURNING *`,
    [req.body.fullName ?? null, req.body.panNumber ?? null, req.body.email ?? null, req.body.phone ?? null, req.params.id]
  );
  send(res, result.rows[0] ?? null, 'Investor updated');
}

export async function deleteInvestor(req: Request, res: Response) {
  await query('DELETE FROM unified_investors WHERE unified_investor_id = $1 OR id::text = $1', [req.params.id]);
  send(res, null, 'Investor deleted');
}

export async function getInvestorAssetAllocation(req: Request, res: Response) {
  const portfolio = await buildPortfolio(req.params.id);
  send(res, portfolio.summary.assetAllocation);
}

export async function getInvestorNetWorth(req: Request, res: Response) {
  const portfolio = await buildPortfolio(req.params.id);
  send(res, { unifiedInvestorId: req.params.id, netWorth: portfolio.summary.totalWealth });
}

export async function getInvestorPortfolio(req: Request, res: Response) {
  const portfolio = await buildPortfolio(req.params.id);
  send(res, portfolio);
}

export async function getInactiveInvestorList(req: Request, res: Response) {
  send(res, await inactiveInvestors(Number(req.query.days ?? 90)));
}

export async function getInvestorTransactions(req: Request, res: Response) {
  const mapping = await findInvestorMapping(req.params.id);
  const [equity, mutualFunds, rentals] = await Promise.all([
    mapping?.equity_investor_id ? equityTransactions(mapping.equity_investor_id) : [],
    mapping?.mf_customer_id ? mfTransactions(mapping.mf_customer_id) : [],
    query(
      `SELECT r.* FROM rental_income_transactions r
       JOIN real_estate_properties p ON p.id = r.property_id
       WHERE p.unified_investor_id = $1
       ORDER BY r.received_date DESC`,
      [req.params.id]
    ).then((result) => result.rows)
  ]);
  send(res, { equity, mutualFunds, rentals });
}

export async function createInvestorMapping(req: Request, res: Response) {
  const result = await query(
    `INSERT INTO investor_identity_mapping (unified_investor_id, equity_investor_id, mf_customer_id)
     VALUES ($1, $2, $3)
     ON CONFLICT (unified_investor_id) DO UPDATE SET
       equity_investor_id = COALESCE(EXCLUDED.equity_investor_id, investor_identity_mapping.equity_investor_id),
       mf_customer_id = COALESCE(EXCLUDED.mf_customer_id, investor_identity_mapping.mf_customer_id)
     RETURNING *`,
    [req.body.unifiedInvestorId, req.body.equityInvestorId ?? null, req.body.mfCustomerId ?? null]
  );
  send(res, result.rows[0], 'Investor mapping created', HTTP_STATUS.CREATED);
}

export async function getInvestorMappings(req: Request, res: Response) {
  const data = await paginatedQuery(
    req,
    'SELECT COUNT(*) FROM investor_identity_mapping',
    'SELECT * FROM investor_identity_mapping ORDER BY id DESC LIMIT $1 OFFSET $2'
  );
  send(res, data);
}

export async function getInvestorMappingById(req: Request, res: Response) {
  const result = await query('SELECT * FROM investor_identity_mapping WHERE id = $1', [req.params.id]);
  send(res, result.rows[0] ?? null);
}

export async function updateInvestorMapping(req: Request, res: Response) {
  const result = await query(
    `UPDATE investor_identity_mapping
        SET equity_investor_id = COALESCE($1, equity_investor_id),
            mf_customer_id = COALESCE($2, mf_customer_id)
      WHERE id = $3
      RETURNING *`,
    [req.body.equityInvestorId ?? null, req.body.mfCustomerId ?? null, req.params.id]
  );
  send(res, result.rows[0] ?? null, 'Investor mapping updated');
}

export async function deleteInvestorMapping(req: Request, res: Response) {
  await query('DELETE FROM investor_identity_mapping WHERE id = $1', [req.params.id]);
  send(res, null, 'Investor mapping deleted');
}

export async function getPropertyByInvestor(req: Request, res: Response) {
  const result = await query('SELECT * FROM real_estate_properties WHERE unified_investor_id = $1 ORDER BY created_at DESC', [req.params.investorId]);
  send(res, result.rows);
}

async function tableItem(req: Request, res: Response, table: string, idColumn: string) {
  const result = await query(`SELECT * FROM ${table} WHERE ${idColumn} = $1`, [req.params.valuationId ?? req.params.rentalId ?? req.params.expenseId ?? req.params.id]);
  send(res, result.rows[0] ?? null);
}

export async function getValuationById(req: Request, res: Response) {
  await tableItem(req, res, 'property_valuation_history', 'id');
}

export async function updateValuation(req: Request, res: Response) {
  const result = await query(
    `UPDATE property_valuation_history
        SET valuation_amount = COALESCE($1, valuation_amount),
            valuation_date = COALESCE($2, valuation_date),
            valuation_source = COALESCE($3, valuation_source),
            notes = COALESCE($4, notes)
      WHERE id = $5 AND property_id = $6
      RETURNING *`,
    [req.body.valuationAmount ?? null, req.body.valuationDate ?? null, req.body.valuationSource ?? null, req.body.notes ?? null, req.params.valuationId, req.params.id]
  );
  send(res, result.rows[0] ?? null, 'Valuation updated');
}

export async function deleteValuation(req: Request, res: Response) {
  await query('DELETE FROM property_valuation_history WHERE id = $1 AND property_id = $2', [req.params.valuationId, req.params.id]);
  send(res, null, 'Valuation deleted');
}

export async function getRentalById(req: Request, res: Response) {
  await tableItem(req, res, 'rental_income_transactions', 'id');
}

export async function updateRental(req: Request, res: Response) {
  const result = await query(
    `UPDATE rental_income_transactions
        SET amount = COALESCE($1, amount),
            received_date = COALESCE($2, received_date),
            payment_status = COALESCE($3, payment_status),
            tenant_name = COALESCE($4, tenant_name),
            notes = COALESCE($5, notes)
      WHERE id = $6 AND property_id = $7
      RETURNING *`,
    [req.body.amount ?? null, req.body.receivedDate ?? null, req.body.paymentStatus ?? null, req.body.tenantName ?? null, req.body.notes ?? null, req.params.rentalId, req.params.id]
  );
  send(res, result.rows[0] ?? null, 'Rental updated');
}

export async function deleteRental(req: Request, res: Response) {
  await query('DELETE FROM rental_income_transactions WHERE id = $1 AND property_id = $2', [req.params.rentalId, req.params.id]);
  send(res, null, 'Rental deleted');
}

export async function addExpense(req: Request, res: Response) {
  const result = await query(
    `INSERT INTO real_estate_expenses (property_id, expense_type, amount, expense_date, notes)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [req.params.id, req.body.expenseType ?? req.body.expense_type, req.body.amount, req.body.expenseDate ?? req.body.expense_date, req.body.notes ?? null]
  );
  send(res, result.rows[0], 'Expense added', HTTP_STATUS.CREATED);
}

export async function getExpenses(req: Request, res: Response) {
  const result = await query('SELECT * FROM real_estate_expenses WHERE property_id = $1 ORDER BY expense_date DESC', [req.params.id]);
  send(res, result.rows);
}

export async function getExpenseById(req: Request, res: Response) {
  await tableItem(req, res, 'real_estate_expenses', 'id');
}

export async function updateExpense(req: Request, res: Response) {
  const result = await query(
    `UPDATE real_estate_expenses
        SET expense_type = COALESCE($1, expense_type),
            amount = COALESCE($2, amount),
            expense_date = COALESCE($3, expense_date),
            notes = COALESCE($4, notes)
      WHERE id = $5 AND property_id = $6
      RETURNING *`,
    [req.body.expenseType ?? null, req.body.amount ?? null, req.body.expenseDate ?? null, req.body.notes ?? null, req.params.expenseId, req.params.id]
  );
  send(res, result.rows[0] ?? null, 'Expense updated');
}

export async function deleteExpense(req: Request, res: Response) {
  await query('DELETE FROM real_estate_expenses WHERE id = $1 AND property_id = $2', [req.params.expenseId, req.params.id]);
  send(res, null, 'Expense deleted');
}

async function buildPortfolio(unifiedInvestorId: string) {
  const mapping = await findInvestorMapping(unifiedInvestorId);
  const [equityValue, mutualFundValue, realEstateValue, rentalIncome] = await Promise.all([
    mapping?.equity_investor_id ? equityTotalValue(mapping.equity_investor_id) : 0,
    mapping?.mf_customer_id ? mfTotalValue(mapping.mf_customer_id) : 0,
    realEstateValueTotal(unifiedInvestorId),
    rentalIncomeTotal(unifiedInvestorId)
  ]);
  const totalWealth = equityValue + mutualFundValue + realEstateValue;
  return {
    summary: {
      unifiedInvestorId,
      totalWealth,
      rentalIncome,
      assetAllocation: {
        EQUITY: totalWealth ? Number(((equityValue / totalWealth) * 100).toFixed(2)) : 0,
        MUTUAL_FUND: totalWealth ? Number(((mutualFundValue / totalWealth) * 100).toFixed(2)) : 0,
        REAL_ESTATE: totalWealth ? Number(((realEstateValue / totalWealth) * 100).toFixed(2)) : 0
      }
    }
  };
}

export async function getPortfolioEquity(req: Request, res: Response) {
  const mapping = await findInvestorMapping(req.params.unifiedInvestorId);
  const data = mapping?.equity_investor_id
    ? { holdings: await equityHoldings(mapping.equity_investor_id), transactions: await equityTransactions(mapping.equity_investor_id), totalValue: await equityTotalValue(mapping.equity_investor_id) }
    : { holdings: [], transactions: [], totalValue: 0 };
  send(res, data);
}

export async function getPortfolioMf(req: Request, res: Response) {
  const mapping = await findInvestorMapping(req.params.unifiedInvestorId);
  const data = mapping?.mf_customer_id
    ? { holdings: await mfHoldings(mapping.mf_customer_id), transactions: await mfTransactions(mapping.mf_customer_id), sips: await mfSips(mapping.mf_customer_id), totalValue: await mfTotalValue(mapping.mf_customer_id) }
    : { holdings: [], transactions: [], sips: [], totalValue: 0 };
  send(res, data);
}

export async function getPortfolioRealEstate(req: Request, res: Response) {
  const properties = await query('SELECT * FROM real_estate_properties WHERE unified_investor_id = $1 ORDER BY created_at DESC', [req.params.unifiedInvestorId]);
  send(res, { properties: properties.rows, totalValue: await realEstateValueTotal(req.params.unifiedInvestorId), rentalIncome: await rentalIncomeTotal(req.params.unifiedInvestorId) });
}

export async function wealthSummary(_req: Request, res: Response) {
  const [equity, mf, realEstate, rental] = await Promise.all([
    query<{ total: string }>('SELECT COALESCE(SUM(quantity * current_market_price), 0) AS total FROM equity_holdings'),
    query<{ total: string }>('SELECT COALESCE(SUM(current_value), 0) AS total FROM mf_customer_funds'),
    query<{ total: string }>('SELECT COALESCE(SUM(current_market_value * ownership_percentage / 100), 0) AS total FROM real_estate_properties WHERE status = $1', ['ACTIVE']),
    query<{ total: string }>("SELECT COALESCE(SUM(amount), 0) AS total FROM rental_income_transactions WHERE payment_status = 'RECEIVED'")
  ]);
  const data = {
    equityValue: Number(equity.rows[0].total),
    mutualFundValue: Number(mf.rows[0].total),
    realEstateValue: Number(realEstate.rows[0].total),
    rentalIncome: Number(rental.rows[0].total)
  };
  send(res, { ...data, totalWealth: data.equityValue + data.mutualFundValue + data.realEstateValue });
}

export async function assetAllocation(req: Request, res: Response) {
  const fake = { status: (await wealthSummaryData()).allocation };
  send(res, fake.status);
}

async function wealthSummaryData() {
  const [equity, mf, realEstate] = await Promise.all([
    query<{ total: string }>('SELECT COALESCE(SUM(quantity * current_market_price), 0) AS total FROM equity_holdings'),
    query<{ total: string }>('SELECT COALESCE(SUM(current_value), 0) AS total FROM mf_customer_funds'),
    query<{ total: string }>("SELECT COALESCE(SUM(current_market_value * ownership_percentage / 100), 0) AS total FROM real_estate_properties WHERE status = 'ACTIVE'")
  ]);
  const values = { EQUITY: Number(equity.rows[0].total), MUTUAL_FUND: Number(mf.rows[0].total), REAL_ESTATE: Number(realEstate.rows[0].total) };
  const total = values.EQUITY + values.MUTUAL_FUND + values.REAL_ESTATE;
  return { values, total, allocation: Object.fromEntries(Object.entries(values).map(([key, value]) => [key, total ? Number(((value / total) * 100).toFixed(2)) : 0])) };
}

export async function topInvestors(_req: Request, res: Response) {
  const result = await query(
    `SELECT ui.unified_investor_id,
            ui.full_name,
            COALESCE(SUM(p.current_market_value * p.ownership_percentage / 100), 0) AS real_estate_value
       FROM unified_investors ui
       LEFT JOIN real_estate_properties p ON p.unified_investor_id = ui.unified_investor_id
      GROUP BY ui.unified_investor_id, ui.full_name
      ORDER BY real_estate_value DESC
      LIMIT 10`
  );
  send(res, result.rows);
}

export async function rentalIncomeSummary(_req: Request, res: Response) {
  const result = await query(
    `SELECT p.unified_investor_id,
            COALESCE(SUM(r.amount), 0) AS rental_income,
            COUNT(r.id) AS transactions
       FROM real_estate_properties p
       LEFT JOIN rental_income_transactions r ON r.property_id = p.id AND r.payment_status = 'RECEIVED'
      GROUP BY p.unified_investor_id
      ORDER BY rental_income DESC`
  );
  send(res, result.rows);
}

export async function investorGrowth(_req: Request, res: Response) {
  const result = await query("SELECT DATE_TRUNC('month', created_at) AS month, COUNT(*) AS investors FROM unified_investors GROUP BY month ORDER BY month");
  send(res, result.rows);
}

export async function portfolioDistribution(_req: Request, res: Response) {
  send(res, await wealthSummaryData());
}

export async function monthlyIncome(_req: Request, res: Response) {
  const result = await query("SELECT DATE_TRUNC('month', received_date) AS month, SUM(amount) AS income FROM rental_income_transactions GROUP BY month ORDER BY month");
  send(res, result.rows);
}

export async function operationsSummary(_req: Request, res: Response) {
  send(res, { sipFailures: (await sipFailures(3)).length, inactiveInvestors: (await inactiveInvestors(90)).length, failedRequests: failedRequests.length });
}

export async function wealthTotal(_req: Request, res: Response) {
  const summary = await wealthSummaryData();
  send(res, { total: summary.total, values: summary.values });
}

export async function wealthDistribution(_req: Request, res: Response) {
  send(res, await wealthSummaryData());
}

export async function serviceHealth(_req: Request, res: Response) {
  const db = await query('SELECT NOW() AS now').then(() => 'ok').catch(() => 'down');
  const equity = await axios.get(`${env.equityServiceUrl}/health`, { timeout: 1500 }).then(() => 'ok').catch(() => 'down');
  const mf = await axios.get(`${env.mfServiceUrl}/health`, { timeout: 1500 }).then(() => 'ok').catch(() => 'down');
  send(res, { database: db, equityService: equity, mfService: mf, redis: 'not configured' });
}

export async function failedRequestList(_req: Request, res: Response) {
  send(res, failedRequests);
}

export async function operationSipFailures(req: Request, res: Response) {
  send(res, await sipFailures(Number(req.query.daysOverdue ?? 3)));
}

export async function operationInactiveInvestors(req: Request, res: Response) {
  send(res, await inactiveInvestors(Number(req.query.days ?? 90)));
}

export async function rateLimitStatus(_req: Request, res: Response) {
  send(res, { enabled: false, mode: 'demo', limit: null, remaining: null });
}

export async function retryQueue(_req: Request, res: Response) {
  send(res, failedRequests.filter((request) => request.status === 'PENDING'));
}

export async function retryFailedRequest(req: Request, res: Response) {
  const item = failedRequests.find((request) => request.id === Number(req.params.id));
  if (item) item.status = 'RETRIED';
  send(res, item ?? null, item ? 'Retry marked' : 'Request not found');
}

export async function health(_req: Request, res: Response) {
  send(res, { status: 'ok', service: 'main-server' });
}

export async function redisHealth(_req: Request, res: Response) {
  send(res, { status: 'not configured', message: 'Redis is ignored for this demo build' });
}

export async function databaseHealth(_req: Request, res: Response) {
  const result = await query('SELECT NOW() AS now');
  send(res, { status: 'ok', now: result.rows[0].now });
}

export async function getAuditById(req: Request, res: Response) {
  const result = await query('SELECT * FROM audit_logs WHERE id = $1', [req.params.id]);
  send(res, result.rows[0] ?? null);
}

export async function equityHealth(_req: Request, res: Response) {
  const result = await axios.get(`${env.equityServiceUrl}/health`, { timeout: 2000 }).then((response) => response.data).catch((error) => ({ status: 'down', message: error.message }));
  send(res, result);
}

export async function mfHealth(_req: Request, res: Response) {
  const result = await axios.get(`${env.mfServiceUrl}/health`, { timeout: 2000 }).then((response) => response.data).catch((error) => ({ status: 'down', message: error.message }));
  send(res, result);
}

export async function equityPortfolio(req: Request, res: Response) {
  send(res, { holdings: await equityHoldings(req.params.investorId), transactions: await equityTransactions(req.params.investorId), totalValue: await equityTotalValue(req.params.investorId) });
}

export async function equityOnlyTransactions(req: Request, res: Response) {
  send(res, await equityTransactions(req.params.investorId));
}

export async function equityOnlyHoldings(req: Request, res: Response) {
  send(res, await equityHoldings(req.params.investorId));
}

export async function equityTokenRefresh(_req: Request, res: Response) {
  const token = jwt.sign({ scope: 'internal' }, env.equityServiceJwtSecret, { expiresIn: '2m' });
  send(res, { token });
}

export async function mfPortfolio(req: Request, res: Response) {
  send(res, { holdings: await mfHoldings(req.params.investorId), transactions: await mfTransactions(req.params.investorId), sips: await mfSips(req.params.investorId), totalValue: await mfTotalValue(req.params.investorId) });
}

export async function mfSipList(req: Request, res: Response) {
  send(res, await mfSips(req.params.investorId));
}

export async function mfNav(req: Request, res: Response) {
  const result = await query('SELECT * FROM mf_schemes WHERE scheme_code = $1', [req.params.fundId]);
  send(res, result.rows[0] ?? null);
}

export async function mfTransactionList(req: Request, res: Response) {
  send(res, await mfTransactions(req.params.investorId));
}

export async function mfHmacGenerate(req: Request, res: Response) {
  const timestamp = Date.now().toString();
  const method = req.body.method ?? 'GET';
  const path = req.body.path ?? '/api/internal/customers/CUST-1001/portfolio';
  const signature = crypto.createHmac('sha256', env.mfServiceHmacSecret).update(`${method}:${path}:${timestamp}`).digest('hex');
  send(res, { apiKey: env.mfServiceApiKey, timestamp, signature });
}

export async function cacheStatus(_req: Request, res: Response) {
  send(res, { provider: 'memory', redis: 'not configured', keys: cache.size });
}

export async function cacheClear(_req: Request, res: Response) {
  cache.clear();
  send(res, null, 'Cache cleared');
}

export async function cachePortfolioClear(req: Request, res: Response) {
  cache.delete(`portfolio:${req.params.investorId}`);
  send(res, null, 'Portfolio cache cleared');
}

export async function adminStats(_req: Request, res: Response) {
  const [users, investors, properties, audit] = await Promise.all([
    query<{ count: string }>('SELECT COUNT(*) FROM users'),
    query<{ count: string }>('SELECT COUNT(*) FROM unified_investors'),
    query<{ count: string }>('SELECT COUNT(*) FROM real_estate_properties'),
    query<{ count: string }>('SELECT COUNT(*) FROM audit_logs')
  ]);
  send(res, { users: Number(users.rows[0].count), investors: Number(investors.rows[0].count), properties: Number(properties.rows[0].count), auditLogs: Number(audit.rows[0].count) });
}

export async function adminActivity(_req: Request, res: Response) {
  const result = await query('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 25');
  send(res, result.rows);
}

export async function adminSystemMetrics(_req: Request, res: Response) {
  send(res, { uptimeSeconds: process.uptime(), memory: process.memoryUsage(), cacheKeys: cache.size });
}

export async function getNotifications(_req: Request, res: Response) {
  send(res, notifications);
}

export async function createNotification(req: Request, res: Response) {
  const item = { id: notifications.length + 1, title: req.body.title ?? 'Notification', message: req.body.message ?? '', read: false, createdAt: new Date().toISOString() };
  notifications.unshift(item);
  send(res, item, 'Notification created', HTTP_STATUS.CREATED);
}

export async function readNotification(req: Request, res: Response) {
  const item = notifications.find((notification) => notification.id === Number(req.params.id));
  if (item) item.read = true;
  send(res, item ?? null, item ? 'Notification read' : 'Notification not found');
}

export async function searchInvestors(req: Request, res: Response) {
  req.query.search = req.query.search ?? req.query.q ?? '';
  await getInvestors(req, res);
}

export async function searchProperties(req: Request, res: Response) {
  const search = `%${String(req.query.search ?? req.query.q ?? '')}%`;
  const result = await query('SELECT * FROM real_estate_properties WHERE property_name ILIKE $1 OR city ILIKE $1 OR COALESCE(address, \'\') ILIKE $1 ORDER BY created_at DESC', [search]);
  send(res, result.rows);
}

export async function searchTransactions(req: Request, res: Response) {
  const search = `%${String(req.query.search ?? req.query.q ?? '')}%`;
  const [equity, mf, rentals] = await Promise.all([
    query('SELECT * FROM equity_transactions WHERE stock_symbol ILIKE $1 OR investor_id ILIKE $1', [search]),
    query('SELECT * FROM mf_transactions WHERE scheme_code ILIKE $1 OR customer_ref ILIKE $1', [search]),
    query('SELECT * FROM rental_income_transactions WHERE COALESCE(tenant_name, \'\') ILIKE $1', [search])
  ]);
  send(res, { equity: equity.rows, mutualFunds: mf.rows, rentals: rentals.rows });
}

export async function exportInvestors(_req: Request, res: Response) {
  const result = await query('SELECT * FROM unified_investors ORDER BY id');
  send(res, result.rows, 'Investors export data');
}

export async function exportProperties(_req: Request, res: Response) {
  const result = await query('SELECT * FROM real_estate_properties ORDER BY id');
  send(res, result.rows, 'Properties export data');
}

export async function exportAuditLogs(_req: Request, res: Response) {
  const result = await query('SELECT * FROM audit_logs ORDER BY id');
  send(res, result.rows, 'Audit logs export data');
}
