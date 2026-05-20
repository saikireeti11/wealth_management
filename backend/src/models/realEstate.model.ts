import { PoolClient } from 'pg';
import { query } from '../config/db';

export type PropertyStatus = 'ACTIVE' | 'SOLD' | 'INACTIVE';

export type RealEstateProperty = {
  id: number;
  unified_investor_id: string;
  property_name: string;
  property_type: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  purchase_price: string;
  current_market_value: string;
  purchase_date: string | null;
  ownership_percentage: string;
  monthly_rental_income: string;
  status: PropertyStatus;
  created_at: string;
  updated_at: string;
};

export type PropertyInput = Omit<RealEstateProperty, 'id' | 'created_at' | 'updated_at'>;
export type PropertyUpdate = Partial<Omit<PropertyInput, 'unified_investor_id'>>;

const propertyColumns = `
  id,
  unified_investor_id,
  property_name,
  property_type,
  address,
  city,
  state,
  country,
  purchase_price,
  current_market_value,
  purchase_date,
  ownership_percentage,
  monthly_rental_income,
  status,
  created_at,
  updated_at
`;

export async function listProperties(filters: { unifiedInvestorId?: string; status?: string; limit: number; offset: number }) {
  const clauses: string[] = [];
  const params: unknown[] = [];

  if (filters.unifiedInvestorId) {
    params.push(filters.unifiedInvestorId);
    clauses.push(`unified_investor_id = $${params.length}`);
  }

  if (filters.status) {
    params.push(filters.status);
    clauses.push(`status = $${params.length}`);
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const total = await query<{ count: string }>(`SELECT COUNT(*) FROM real_estate_properties ${where}`, params);

  params.push(filters.limit, filters.offset);
  const rows = await query<RealEstateProperty>(
    `SELECT ${propertyColumns}
       FROM real_estate_properties
       ${where}
      ORDER BY created_at DESC
      LIMIT $${params.length - 1}
      OFFSET $${params.length}`,
    params
  );

  return { rows: rows.rows, total: Number(total.rows[0].count) };
}

export async function findProperty(id: number): Promise<RealEstateProperty | null> {
  const result = await query<RealEstateProperty>(`SELECT ${propertyColumns} FROM real_estate_properties WHERE id = $1`, [id]);
  return result.rows[0] ?? null;
}

export async function createProperty(client: PoolClient, property: PropertyInput): Promise<RealEstateProperty> {
  const result = await client.query<RealEstateProperty>(
    `INSERT INTO real_estate_properties (
       unified_investor_id,
       property_name,
       property_type,
       address,
       city,
       state,
       country,
       purchase_price,
       current_market_value,
       purchase_date,
       ownership_percentage,
       monthly_rental_income,
       status
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
     RETURNING ${propertyColumns}`,
    [
      property.unified_investor_id,
      property.property_name,
      property.property_type,
      property.address,
      property.city,
      property.state,
      property.country,
      property.purchase_price,
      property.current_market_value,
      property.purchase_date,
      property.ownership_percentage,
      property.monthly_rental_income,
      property.status
    ]
  );

  return result.rows[0];
}

export async function updateProperty(client: PoolClient, id: number, property: PropertyUpdate): Promise<RealEstateProperty | null> {
  const allowedFields: Record<string, unknown> = {
    property_name: property.property_name,
    property_type: property.property_type,
    address: property.address,
    city: property.city,
    state: property.state,
    country: property.country,
    purchase_price: property.purchase_price,
    current_market_value: property.current_market_value,
    purchase_date: property.purchase_date,
    ownership_percentage: property.ownership_percentage,
    monthly_rental_income: property.monthly_rental_income,
    status: property.status
  };

  const fieldsToUpdate = Object.entries(allowedFields).filter(([, value]) => value !== undefined);
  if (!fieldsToUpdate.length) {
    return findProperty(id);
  }

  const params = fieldsToUpdate.map(([, value]) => value);
  const setClause = fieldsToUpdate.map(([key], index) => `${key} = $${index + 1}`).join(', ');

  params.push(id);
  const result = await client.query<RealEstateProperty>(
    `UPDATE real_estate_properties
        SET ${setClause}, updated_at = NOW()
      WHERE id = $${params.length}
      RETURNING ${propertyColumns}`,
    params
  );

  return result.rows[0] ?? null;
}

export async function deleteProperty(client: PoolClient, id: number): Promise<boolean> {
  const result = await client.query('DELETE FROM real_estate_properties WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function realEstateValueTotal(unifiedInvestorId: string): Promise<number> {
  const result = await query<{ total: string }>(
    `SELECT COALESCE(SUM(current_market_value * ownership_percentage / 100), 0) AS total
       FROM real_estate_properties
      WHERE unified_investor_id = $1
        AND status = $2`,
    [unifiedInvestorId, 'ACTIVE']
  );

  return Number(result.rows[0].total);
}

export async function rentalIncomeTotal(unifiedInvestorId: string): Promise<number> {
  const result = await query<{ total: string }>(
    `SELECT COALESCE(SUM(r.amount), 0) AS total
       FROM rental_income_transactions r
       JOIN real_estate_properties p ON p.id = r.property_id
      WHERE p.unified_investor_id = $1
        AND r.payment_status = 'RECEIVED'`,
    [unifiedInvestorId]
  );

  return Number(result.rows[0].total);
}

export async function listValuations(propertyId: number) {
  const result = await query('SELECT * FROM property_valuation_history WHERE property_id = $1 ORDER BY valuation_date DESC', [propertyId]);
  return result.rows;
}

export async function addValuation(
  client: PoolClient,
  propertyId: number,
  input: { valuationAmount: number; valuationDate: string; valuationSource?: string; notes?: string }
) {
  const result = await client.query(
    `INSERT INTO property_valuation_history (property_id, valuation_amount, valuation_date, valuation_source, notes)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [propertyId, input.valuationAmount, input.valuationDate, input.valuationSource ?? null, input.notes ?? null]
  );

  await client.query('UPDATE real_estate_properties SET current_market_value = $1, updated_at = NOW() WHERE id = $2', [
    input.valuationAmount,
    propertyId
  ]);

  return result.rows[0];
}

export async function listRentals(propertyId: number) {
  const result = await query('SELECT * FROM rental_income_transactions WHERE property_id = $1 ORDER BY received_date DESC', [propertyId]);
  return result.rows;
}

export async function addRental(
  client: PoolClient,
  propertyId: number,
  input: { amount: number; receivedDate: string; paymentStatus: string; tenantName?: string; notes?: string }
) {
  const result = await client.query(
    `INSERT INTO rental_income_transactions (property_id, amount, received_date, payment_status, tenant_name, notes)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [propertyId, input.amount, input.receivedDate, input.paymentStatus, input.tenantName ?? null, input.notes ?? null]
  );

  return result.rows[0];
}
