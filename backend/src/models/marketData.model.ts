import { query } from '../config/db';

export async function equityHoldings(investorId: string) {
  const result = await query(
    `SELECT h.*,
            mp.company_name,
            (h.quantity * h.current_market_price) AS market_value
       FROM equity_holdings h
       LEFT JOIN equity_market_prices mp ON mp.stock_symbol = h.stock_symbol
      WHERE h.investor_id = $1
      ORDER BY market_value DESC`,
    [investorId]
  );

  return result.rows;
}

export async function equityTransactions(investorId: string) {
  const result = await query('SELECT * FROM equity_transactions WHERE investor_id = $1 ORDER BY executed_at DESC', [investorId]);
  return result.rows;
}

export async function equityTotalValue(investorId: string): Promise<number> {
  const result = await query<{ total: string }>('SELECT COALESCE(SUM(quantity * current_market_price), 0) AS total FROM equity_holdings WHERE investor_id = $1', [
    investorId
  ]);

  return Number(result.rows[0].total);
}

export async function mfHoldings(customerRef: string) {
  const result = await query(
    `SELECT f.*,
            s.scheme_name,
            s.amc_name,
            s.fund_category,
            s.risk_category,
            s.nav_value,
            s.nav_date
       FROM mf_customer_funds f
       JOIN mf_schemes s ON s.scheme_code = f.scheme_code
      WHERE f.customer_ref = $1
      ORDER BY f.current_value DESC`,
    [customerRef]
  );

  return result.rows;
}

export async function mfTransactions(customerRef: string) {
  const result = await query('SELECT * FROM mf_transactions WHERE customer_ref = $1 ORDER BY executed_at DESC', [customerRef]);
  return result.rows;
}

export async function mfSips(customerRef?: string) {
  const result = customerRef
    ? await query('SELECT * FROM mf_sips WHERE customer_ref = $1 ORDER BY next_due_date NULLS LAST', [customerRef])
    : await query('SELECT * FROM mf_sips ORDER BY next_due_date NULLS LAST');

  return result.rows;
}

export async function mfTotalValue(customerRef: string): Promise<number> {
  const result = await query<{ total: string }>('SELECT COALESCE(SUM(current_value), 0) AS total FROM mf_customer_funds WHERE customer_ref = $1', [customerRef]);
  return Number(result.rows[0].total);
}

export async function sipFailures(daysOverdue: number) {
  const result = await query(
    `SELECT s.*,
            c.full_name,
            c.email
       FROM mf_sips s
       JOIN mf_customers c ON c.customer_ref = s.customer_ref
      WHERE s.sip_status = 'ACTIVE'
        AND s.next_due_date IS NOT NULL
        AND s.next_due_date < CURRENT_DATE - ($1::text || ' days')::interval
      ORDER BY s.next_due_date ASC`,
    [daysOverdue]
  );

  return result.rows;
}
