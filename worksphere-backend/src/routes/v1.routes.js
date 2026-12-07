import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { schemas, validate } from "../validation/schemas.js";
import { ctrl } from "../controllers/worksphere.controller.js";

export const v1Router = Router();

v1Router.post("/organizations", requireAuth, requireRole("platform_admin", "org_owner"), validate(schemas.org), ctrl.createOrg);
v1Router.get("/organizations", requireAuth, ctrl.listOrgs);

v1Router.post("/orgs/:orgId/memberships", requireAuth, requireRole("platform_admin", "org_owner"), validate(schemas.membership), ctrl.createMembership);
v1Router.get("/orgs/:orgId/memberships", requireAuth, ctrl.listMemberships);

v1Router.post("/orgs/:orgId/projects", requireAuth, requireRole("platform_admin", "org_owner", "project_manager"), validate(schemas.project), ctrl.createProject);
v1Router.get("/orgs/:orgId/projects", requireAuth, ctrl.listProjects);

v1Router.post("/orgs/:orgId/tasks", requireAuth, requireRole("platform_admin", "org_owner", "project_manager", "member"), validate(schemas.task), ctrl.createTask);
v1Router.get("/orgs/:orgId/tasks", requireAuth, ctrl.listTasks);

v1Router.post("/orgs/:orgId/comments", requireAuth, requireRole("platform_admin", "org_owner", "project_manager", "member"), validate(schemas.comment), ctrl.createComment);
v1Router.get("/orgs/:orgId/comments", requireAuth, ctrl.listComments);

v1Router.post("/orgs/:orgId/attachments", requireAuth, requireRole("platform_admin", "org_owner", "project_manager", "member"), validate(schemas.attachment), ctrl.createAttachment);
v1Router.get("/orgs/:orgId/attachments", requireAuth, ctrl.listAttachments);

v1Router.get("/orgs/:orgId/audit", requireAuth, requireRole("platform_admin", "org_owner", "auditor"), ctrl.listAudit);
