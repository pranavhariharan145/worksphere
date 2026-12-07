import { Router } from "express";
import { requireAuth, requireOrgRole } from "../middleware/auth.js";
import { schemas, validate } from "../validation/schemas.js";
import { ctrl } from "../controllers/worksphere.controller.js";

export const v1Router = Router();

// Public Authentication Routes
v1Router.post("/auth/register", validate(schemas.register), ctrl.register);
v1Router.post("/auth/login", validate(schemas.login), ctrl.login);
v1Router.post("/auth/refresh", validate(schemas.refresh), ctrl.refresh);
v1Router.post("/auth/logout", validate(schemas.refresh), ctrl.logout);

// Protected Routes (Bearer JWT required)
v1Router.get("/auth/me", requireAuth, ctrl.me);
v1Router.post("/organizations", requireAuth, validate(schemas.org), ctrl.createOrg);
v1Router.get("/organizations", requireAuth, ctrl.listOrgs);

// Organization-Scoped & Role-Enforced Routes
v1Router.post("/orgs/:orgId/memberships", requireAuth, requireOrgRole("org_owner"), validate(schemas.membership), ctrl.createMembership);
v1Router.get("/orgs/:orgId/memberships", requireAuth, requireOrgRole(), ctrl.listMemberships);

v1Router.post("/orgs/:orgId/projects", requireAuth, requireOrgRole("org_owner", "project_manager"), validate(schemas.project), ctrl.createProject);
v1Router.get("/orgs/:orgId/projects", requireAuth, requireOrgRole(), ctrl.listProjects);

v1Router.post("/orgs/:orgId/tasks", requireAuth, requireOrgRole("org_owner", "project_manager", "member"), validate(schemas.task), ctrl.createTask);
v1Router.get("/orgs/:orgId/tasks", requireAuth, requireOrgRole(), ctrl.listTasks);

v1Router.post("/orgs/:orgId/comments", requireAuth, requireOrgRole("org_owner", "project_manager", "member"), validate(schemas.comment), ctrl.createComment);
v1Router.get("/orgs/:orgId/comments", requireAuth, requireOrgRole(), ctrl.listComments);

v1Router.post("/orgs/:orgId/attachments", requireAuth, requireOrgRole("org_owner", "project_manager", "member"), validate(schemas.attachment), ctrl.createAttachment);
v1Router.get("/orgs/:orgId/attachments", requireAuth, requireOrgRole(), ctrl.listAttachments);

v1Router.get("/orgs/:orgId/audit", requireAuth, requireOrgRole("org_owner", "auditor"), ctrl.listAudit);
