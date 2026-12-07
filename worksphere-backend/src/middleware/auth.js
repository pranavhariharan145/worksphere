const ROLES = ["platform_admin", "org_owner", "project_manager", "member", "auditor"];

export function requireAuth(req, res, next) {
  const role = req.header("x-user-role");
  const userId = req.header("x-user-id") || "user-1";
  if (!role || !ROLES.includes(role)) {
    return res.status(401).json({ error: "Unauthorized: valid x-user-role header required" });
  }
  req.user = { id: userId, role };
  next();
}

export function requireRole(...allowed) {
  return (req, res, next) => {
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden: insufficient permissions" });
    }
    next();
  };
}
