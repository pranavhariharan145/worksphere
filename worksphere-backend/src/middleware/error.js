export function errorHandler(err, _req, res, _next) {
  if (err.code === "23505") return res.status(409).json({ error: "Duplicate record already exists" });
  if (err.code === "23503") return res.status(400).json({ error: "Referenced parent record not found" });
  if (err.code === "22P02") return res.status(400).json({ error: "Invalid UUID format" });
  if (err.status) return res.status(err.status).json({ error: err.message });
  return res.status(500).json({ error: "Internal server error" });
}
