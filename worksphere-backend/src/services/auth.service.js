import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db/pool.js";

const JWT_SECRET = process.env.JWT_SECRET || "worksphere-super-secret-dev-key-change-in-prod";
const ACCESS_TTL = "15m";
const REFRESH_DAYS = 7;

const hashToken = (raw) => crypto.createHash("sha256").update(raw).digest("hex");

function signAccessToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, isPlatformAdmin: user.is_platform_admin },
    JWT_SECRET,
    { expiresIn: ACCESS_TTL }
  );
}

async function issueRefreshToken(client, userId, familyId = crypto.randomUUID()) {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + REFRESH_DAYS * 86400 * 1000);

  const { rows } = await client.query(
    `INSERT INTO refresh_tokens (user_id, family_id, token_hash, expires_at)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    [userId, familyId, tokenHash, expiresAt]
  );
  return { id: rows[0].id, rawToken };
}

export const authService = {
  async register({ email, password, fullName }) {
    const normalized = email.toLowerCase().trim();
    const passwordHash = await bcrypt.hash(password, 10);
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const { rows } = await client.query(
        `INSERT INTO users (email, password_hash, full_name)
         VALUES ($1, $2, $3) RETURNING id, email, full_name, is_platform_admin`,
        [normalized, passwordHash, fullName.trim()]
      );
      const user = rows[0];
      // Attach any pre-existing org memberships invited by email
      await client.query("UPDATE memberships SET user_id = $1 WHERE lower(user_email) = $2", [user.id, normalized]);
      const refresh = await issueRefreshToken(client, user.id);
      await client.query("COMMIT");

      return {
        user: { id: user.id, email: user.email, fullName: user.full_name },
        accessToken: signAccessToken(user),
        refreshToken: refresh.rawToken,
      };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  async login({ email, password }) {
    const { rows } = await pool.query(
      "SELECT id, email, full_name, password_hash, is_platform_admin FROM users WHERE email = $1",
      [email.toLowerCase().trim()]
    );
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      const err = new Error("Invalid email or password");
      err.status = 401;
      throw err;
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const refresh = await issueRefreshToken(client, user.id);
      await client.query("COMMIT");
      return {
        user: { id: user.id, email: user.email, fullName: user.full_name },
        accessToken: signAccessToken(user),
        refreshToken: refresh.rawToken,
      };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  async refresh(rawRefreshToken) {
    const tokenHash = hashToken(rawRefreshToken);
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      // Row-level lock prevents concurrent race conditions during rotation
      const { rows } = await client.query(
        "SELECT * FROM refresh_tokens WHERE token_hash = $1 FOR UPDATE",
        [tokenHash]
      );
      const stored = rows[0];

      if (!stored) {
        const err = new Error("Invalid refresh token");
        err.status = 401;
        throw err;
      }

      // Replay detection: if token was already rotated/revoked, revoke entire family
      if (stored.revoked_at) {
        await client.query("UPDATE refresh_tokens SET revoked_at = NOW() WHERE family_id = $1 AND revoked_at IS NULL", [stored.family_id]);
        await client.query("COMMIT");
        const err = new Error("Refresh token reuse detected; session family revoked");
        err.status = 401;
        throw err;
      }

      if (new Date(stored.expires_at) <= new Date()) {
        await client.query("UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = $1", [stored.id]);
        await client.query("COMMIT");
        const err = new Error("Refresh token expired");
        err.status = 401;
        throw err;
      }

      const nextToken = await issueRefreshToken(client, stored.user_id, stored.family_id);
      await client.query(
        "UPDATE refresh_tokens SET revoked_at = NOW(), replaced_by_id = $1 WHERE id = $2",
        [nextToken.id, stored.id]
      );

      const userRes = await client.query("SELECT id, email, is_platform_admin FROM users WHERE id = $1", [stored.user_id]);
      await client.query("COMMIT");

      return {
        accessToken: signAccessToken(userRes.rows[0]),
        refreshToken: nextToken.rawToken,
      };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  async logout(rawRefreshToken) {
    const tokenHash = hashToken(rawRefreshToken);
    await pool.query(
      "UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1 AND revoked_at IS NULL",
      [tokenHash]
    );
  },
};
