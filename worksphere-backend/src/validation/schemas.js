import { z } from "zod";

export const schemas = {
  org: z.object({ name: z.string().min(2) }),
  invitation: z.object({
    orgId: z.string().min(1),
    email: z.string().email(),
    role: z.enum(["org_owner", "project_manager", "member", "auditor"]),
  }),
  team: z.object({ orgId: z.string().min(1), name: z.string().min(2) }),
  project: z.object({ orgId: z.string().min(1), name: z.string().min(2) }),
  milestone: z.object({ projectId: z.string().min(1), title: z.string().min(2) }),
  task: z.object({
    projectId: z.string().min(1),
    title: z.string().min(2),
    status: z.enum(["todo", "in_progress", "done"]).default("todo"),
  }),
  comment: z.object({ taskId: z.string().min(1), body: z.string().min(1) }),
};

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        error: "Invalid input",
        details: result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`),
      });
    }
    req.body = result.data;
    next();
  };
}
