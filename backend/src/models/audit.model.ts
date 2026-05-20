import { PoolClient } from 'pg';
import { query } from '../config/db';
import { toPagination } from '../utils/pagination';

export async function insertAuditLog(
  client: PoolClient,
  input: { userId?: number; action: string; entityType: string; entityId?: string; metadata?: unknown }
): Promise<void> {
  await client.query('CALL insert_audit_log($1, $2, $3, $4, $5::jsonb)', [
    input.userId ?? null,
    input.action,
    input.entityType,
    input.entityId ?? null,
    JSON.stringify(input.metadata ?? {})
  ]);
}

export async function listAuditLogs(filters: { page?: string; limit?: string; entityType?: string }) {
  const { page, limit, offset } = toPagination(filters);
  const params: unknown[] = [];
  const where = filters.entityType ? 'WHERE entity_type = $1' : '';

  if (filters.entityType) {
    params.push(filters.entityType);
  }

  const total = await query<{ count: string }>(`SELECT COUNT(*) FROM audit_logs ${where}`, params);

  params.push(limit, offset);
  const rows = await query(`SELECT * FROM audit_logs ${where} ORDER BY created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`, params);

  return {
    data: rows.rows,
    pagination: { page, limit, total: Number(total.rows[0].count) }
  };
}
