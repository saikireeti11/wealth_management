import { PoolClient } from 'pg';
import { query } from '../config/db';

export type UnifiedInvestor = {
  id: number;
  unified_investor_id: string;
  full_name: string;
  pan_number: string | null;
  email: string | null;
  phone: string | null;
  created_at: string;
};

export type InvestorIdentityMapping = {
  id: number;
  unified_investor_id: string;
  equity_investor_id: string | null;
  mf_customer_id: string | null;
  created_at: string;
};

export async function findInvestor(unifiedInvestorId: string): Promise<UnifiedInvestor | null> {
  const result = await query<UnifiedInvestor>('SELECT * FROM unified_investors WHERE unified_investor_id = $1', [unifiedInvestorId]);
  return result.rows[0] ?? null;
}

export async function findInvestorMapping(unifiedInvestorId: string): Promise<InvestorIdentityMapping | null> {
  const result = await query<InvestorIdentityMapping>('SELECT * FROM investor_identity_mapping WHERE unified_investor_id = $1', [unifiedInvestorId]);
  return result.rows[0] ?? null;
}

export async function saveInvestorMapping(
  client: PoolClient,
  input: { unifiedInvestorId: string; equityInvestorId?: string; mfCustomerId?: string }
): Promise<InvestorIdentityMapping> {
  const result = await client.query<InvestorIdentityMapping>(
    `INSERT INTO investor_identity_mapping (unified_investor_id, equity_investor_id, mf_customer_id)
     VALUES ($1, $2, $3)
     ON CONFLICT (unified_investor_id)
     DO UPDATE SET
       equity_investor_id = COALESCE(EXCLUDED.equity_investor_id, investor_identity_mapping.equity_investor_id),
       mf_customer_id = COALESCE(EXCLUDED.mf_customer_id, investor_identity_mapping.mf_customer_id)
     RETURNING *`,
    [input.unifiedInvestorId, input.equityInvestorId ?? null, input.mfCustomerId ?? null]
  );

  return result.rows[0];
}

export async function inactiveInvestors(days: number) {
  const result = await query(
    `SELECT ui.unified_investor_id,
            ui.full_name,
            GREATEST(MAX(r.created_at), MAX(e.created_at), ui.created_at) AS last_activity_at
       FROM unified_investors ui
       LEFT JOIN real_estate_properties p ON p.unified_investor_id = ui.unified_investor_id
       LEFT JOIN rental_income_transactions r ON r.property_id = p.id
       LEFT JOIN real_estate_expenses e ON e.property_id = p.id
      GROUP BY ui.unified_investor_id, ui.full_name, ui.created_at
      HAVING GREATEST(MAX(r.created_at), MAX(e.created_at), ui.created_at) < NOW() - ($1::text || ' days')::interval`,
    [days]
  );

  return result.rows;
}
