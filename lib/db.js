import { neon } from "@neondatabase/serverless";

let cachedClient = null;
let cachedUrl = null;

export function isDatabaseConfigured() {
  return typeof process.env.DATABASE_URL === "string" && process.env.DATABASE_URL.trim().length > 0;
}

function getSqlClient() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    const error = new Error("Database is not configured. Set the DATABASE_URL environment variable.");
    error.code = "DB_NOT_CONFIGURED";
    throw error;
  }

  if (!cachedClient || cachedUrl !== url) {
    cachedClient = neon(url);
    cachedUrl = url;
  }

  return cachedClient;
}

function mapUserRow(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name ?? null,
    passwordHash: row.password_hash,
    createdAt: row.created_at,
  };
}

/**
 * Look up a user by normalized lowercase email.
 *
 * @param {string} email
 * @returns {Promise<{ id: string, email: string, displayName: string | null, passwordHash: string, createdAt: string | Date } | null>}
 */
export async function findByEmail(email) {
  const sql = getSqlClient();
  const normalizedEmail = String(email).trim().toLowerCase();

  const rows = await sql`
    SELECT id, email, display_name, password_hash, created_at
    FROM users
    WHERE LOWER(email) = ${normalizedEmail}
    LIMIT 1
  `;

  return mapUserRow(rows[0]);
}

/**
 * Persist a new user record using parameterized SQL.
 * Expects `passwordHash` (never a raw password).
 *
 * @param {{ id: string, email: string, displayName: string | null, passwordHash: string }} record
 * @returns {Promise<{ id: string, email: string, displayName: string | null, passwordHash: string, createdAt: string | Date }>}
 */
export async function saveUser({ id, email, displayName, passwordHash }) {
  const sql = getSqlClient();
  const normalizedEmail = String(email).trim().toLowerCase();

  const rows = await sql`
    INSERT INTO users (id, email, display_name, password_hash)
    VALUES (${id}, ${normalizedEmail}, ${displayName}, ${passwordHash})
    RETURNING id, email, display_name, password_hash, created_at
  `;

  return mapUserRow(rows[0]);
}
