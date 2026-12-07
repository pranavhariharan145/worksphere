import { z } from "zod";

export const schemas = {
  register: z.object({
    email: z.string().email(),
    password: z.string().min(8, "Password must be at least 8 characters"),
    fullName: z.string().min(2),
  }),
  login: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
  refresh: z.object({
    refreshToken: z.string().min(10),
  }),
  org: z.object({ name: z.string().min(2), slug: z.string().regex(/^[a-z0-9-]+$/) }),
  membership: z.object({ userEmail: z.string().email(), role: z.enum(["org_owner", "project_manager", "member", "auditor"]) }),
  project: z.object({ name: z.string().min(2) }),
  task: z.object({ projectId: z.string().uuid(), title: z.string().min(2), status: z.enum(["todo", "in_progress", "done"]).default("todo") }),
  comment: z.object({ taskId: z.string().uuid(), body: z.string().min(1) }),
  attachment: z.object({ taskId: z.string().uuid(), fileName: z.string().min(1), fileUrl: z.string().url() }),
};

export function validate(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid input", details: parsed.error.issues.map((i) => i.message) });
    }
    req.body = parsed.data;
    next();
  };
}
