import jwt from "jsonwebtoken";
import { pool } from "../db/pool.js";

const JWT_SECRET = process.env.JWT_SECRET || "worksphere-super-secret-dev-key-change-in-prod";

export function requireAuth(req, res, next) {
  const header = req.header("authorization") || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Unauthorized: Bearer access token required" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = {
      id: payload.sub,
      email: payload.email,
      isPlatformAdmin: Boolean(payload.isPlatformAdmin),
    };
    next();
  } catch {
    return res.status(401).json({ error: "Unauthorized: invalid or expired access token" });
  }
}

// Loads user membership for :orgId and checks allowed roles on the server
export function requireOrgRole(...allowedRoles) {
  return async (req, res, next) => {
    try {
      if (req.user.isPlatformAdmin) {
        req.orgRole = "platform_admin";
        return next();
      }
      const { orgId } = req.params;
      const { rows } = await pool.query(
        "SELECT role FROM memberships WHERE org_id = $1 AND (user_id = $2 OR lower(user_email) = $3)",
        [orgId, req.user.id, req.user.email.toLowerCase()]
      );

      if (rows.length === 0) {
        return res.status(403).json({ error: "Forbidden: not a member of this organization" });
      }
      if (allowedRoles.length > 0 && !allowedRoles.includes(rows[0].role)) {
        return res.status(403).json({ error: "Forbidden: insufficient role permissions" });
      }
      req.orgRole = rows[0].role;
      next();
    } catch (err) {
      next(err);
    }
  };
}
