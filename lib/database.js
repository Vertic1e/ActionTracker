'use strict';

const { Pool } = require('pg');
const { randomUUID } = require('node:crypto');
const { hashPassword, isStrongPassword, normalizeEmail, isValidEmail } = require('./security');

const POOL_KEY = Symbol.for('actiontracker.postgres.pool');
let testPool = null;
let schemaPromise = null;

function getPool() {
  if (testPool) return testPool;
  if (globalThis[POOL_KEY]) return globalThis[POOL_KEY];
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not configured');
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: Number(process.env.PG_POOL_MAX) || 5,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 7000,
    allowExitOnIdle: process.env.NODE_ENV !== 'production'
  });
  pool.on('error', error => console.error('PostgreSQL pool error:', error.message));
  globalThis[POOL_KEY] = pool;
  return pool;
}

async function bootstrapAdministrator(pool) {
  const email = normalizeEmail(process.env.BOOTSTRAP_ADMIN_EMAIL || '');
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD || '';
  if (!email || !password) return;
  if (!isValidEmail(email)) throw new Error('BOOTSTRAP_ADMIN_EMAIL must be a valid email address');
  if (!isStrongPassword(password)) throw new Error('BOOTSTRAP_ADMIN_PASSWORD must be at least 14 characters and include multiple character types');
  const displayName = String(process.env.BOOTSTRAP_ADMIN_NAME || 'Workspace administrator').trim();
  if (!displayName || displayName.length > 100) throw new Error('BOOTSTRAP_ADMIN_NAME must be 1 to 100 characters');

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const existingAdmins = await client.query("SELECT id FROM app_users WHERE role = 'admin' AND active = TRUE LIMIT 1");
    if (existingAdmins.rowCount === 0) {
      const emailOwner = await client.query('SELECT id, role FROM app_users WHERE email = $1 LIMIT 1', [email]);
      if (emailOwner.rowCount && emailOwner.rows[0].role !== 'admin') {
        throw new Error('BOOTSTRAP_ADMIN_EMAIL already belongs to a non-admin account');
      }
      if (!emailOwner.rowCount) {
        const id = randomUUID();
        const passwordHash = await hashPassword(password);
        await client.query(
          `INSERT INTO app_users (id, email, display_name, role, password_hash, active, must_change_password)
           VALUES ($1, $2, $3, 'admin', $4, TRUE, TRUE)
           ON CONFLICT (email) DO NOTHING`,
          [id, email, displayName, passwordHash]
        );
      }
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

async function ensureSchema() {
  if (schemaPromise) return schemaPromise;
  schemaPromise = (async () => {
    const pool = getPool();
    await pool.query(`
      CREATE TABLE IF NOT EXISTS app_users (
        id UUID PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        display_name TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('admin', 'user')),
        password_hash TEXT NOT NULL,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        must_change_password BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE app_users ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT FALSE;
      CREATE INDEX IF NOT EXISTS app_users_role_idx ON app_users (role, active);

      CREATE TABLE IF NOT EXISTS app_sessions (
        token_hash CHAR(64) PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS app_sessions_expiry_idx ON app_sessions (expires_at);
      CREATE INDEX IF NOT EXISTS app_sessions_user_idx ON app_sessions (user_id);

      CREATE TABLE IF NOT EXISTS app_invitations (
        id UUID PRIMARY KEY,
        email TEXT NOT NULL,
        token_hash CHAR(64) NOT NULL UNIQUE,
        created_by UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
        accepted_by UUID REFERENCES app_users(id) ON DELETE SET NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        accepted_at TIMESTAMPTZ,
        revoked_at TIMESTAMPTZ,
        CHECK (accepted_at IS NULL OR revoked_at IS NULL)
      );
      CREATE INDEX IF NOT EXISTS app_invitations_creator_idx ON app_invitations (created_by, created_at DESC);
      CREATE UNIQUE INDEX IF NOT EXISTS app_invitations_pending_email_idx
        ON app_invitations (email) WHERE accepted_at IS NULL AND revoked_at IS NULL;

      CREATE TABLE IF NOT EXISTS workspace_state (
        workspace_id SMALLINT PRIMARY KEY CHECK (workspace_id = 1),
        data JSONB NOT NULL,
        revision BIGINT NOT NULL DEFAULT 1,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      INSERT INTO workspace_state (workspace_id, data, revision)
      VALUES (1, '{"version":1,"settings":{"staleAfterDays":7},"projects":[],"tasks":[],"activities":[],"assets":[]}'::jsonb, 1)
      ON CONFLICT (workspace_id) DO NOTHING;

      CREATE TABLE IF NOT EXISTS login_attempts (
        rate_key CHAR(64) PRIMARY KEY,
        window_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        failures INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS admin_mutation_lock (
        lock_id SMALLINT PRIMARY KEY CHECK (lock_id = 1)
      );
      INSERT INTO admin_mutation_lock (lock_id) VALUES (1) ON CONFLICT (lock_id) DO NOTHING;
    `);
    await bootstrapAdministrator(pool);
    return pool;
  })().catch(error => {
    schemaPromise = null;
    throw error;
  });
  return schemaPromise;
}

function setPoolForTests(pool) {
  testPool = pool;
  schemaPromise = null;
}

function resetPoolForTests() {
  testPool = null;
  schemaPromise = null;
}

module.exports = { ensureSchema, getPool, setPoolForTests, resetPoolForTests };
