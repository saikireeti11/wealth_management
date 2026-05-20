import { PoolClient } from 'pg';
import { query } from '../config/db';
import { RoleName } from '../constants/roles';

export type UserRecord = {
  id: number;
  email: string;
  password_hash: string;
  full_name: string;
  is_active: boolean;
  roles: RoleName[];
};

export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const result = await query<UserRecord>(
    `SELECT u.user_id AS id,
            u.email,
            u.password AS password_hash,
            u.name AS full_name,
            TRUE AS is_active,
            COALESCE(array_agg(r.name) FILTER (WHERE r.name IS NOT NULL), '{}') AS roles
       FROM users u
       LEFT JOIN user_roles ur ON ur.user_id = u.user_id
       LEFT JOIN roles r ON r.id = ur.role_id
      WHERE u.email = $1
      GROUP BY u.user_id, u.email, u.password, u.name`,
    [email]
  );

  return result.rows[0] ?? null;
}

export async function createUser(
  client: PoolClient,
  input: { email: string; passwordHash: string; fullName: string; roles: RoleName[] }
): Promise<UserRecord> {
  const user = await client.query<UserRecord>(
    `INSERT INTO users (name, email, password)
     VALUES ($1, $2, $3)
     RETURNING user_id AS id,
               email,
               password AS password_hash,
               name AS full_name,
               TRUE AS is_active,
               ARRAY[]::varchar[] AS roles`,
    [input.fullName, input.email, input.passwordHash]
  );

  for (const role of input.roles) {
    await client.query(
      `INSERT INTO user_roles (user_id, role_id)
       SELECT $1, id FROM roles WHERE name = $2
       ON CONFLICT DO NOTHING`,
      [user.rows[0].id, role]
    );
  }

  return { ...user.rows[0], roles: input.roles };
}

export async function saveRefreshToken(userId: number, token: string, expiresAt: Date): Promise<void> {
  await query('INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)', [userId, token, expiresAt]);
}

export async function findRefreshToken(token: string): Promise<{ user_id: number; email: string; roles: RoleName[] } | null> {
  const result = await query<{ user_id: number; email: string; roles: RoleName[] }>(
    `SELECT rt.user_id,
            u.email,
            COALESCE(array_agg(r.name) FILTER (WHERE r.name IS NOT NULL), '{}') AS roles
       FROM refresh_tokens rt
       JOIN users u ON u.user_id = rt.user_id
       LEFT JOIN user_roles ur ON ur.user_id = u.user_id
       LEFT JOIN roles r ON r.id = ur.role_id
      WHERE rt.token = $1
        AND rt.expires_at > NOW()
      GROUP BY rt.user_id, u.email`,
    [token]
  );

  return result.rows[0] ?? null;
}
