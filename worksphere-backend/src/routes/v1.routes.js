import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { schemas, validate } from "../validation/schemas.js";
import { ctrl } from "../controllers/worksphere.controller.js";

export const v1Router = Router();
v1Router.use(requireAuth);

v1Router.post("/organizations", requireRole("platform_admin", "org_owner"), validate(schemas.org), ctrl.createOrg);
v1Router.get("/organizations", ctrl.listOrgs);

v1Router.post("/invitations", requireRole("platform_admin", "org_owner"), validate(schemas.invitation), ctrl.createInvitation);
v1Router.get("/invitations", requireRole("platform_admin", "org_owner", "auditor"), ctrl.listInvitations);

v1Router.post("/teams", requireRole("platform_admin", "org_owner", "project_manager"), validate(schemas.team), ctrl.createTeam);
v1Router.get("/teams", ctrl.listTeams);

v1Router.post("/projects", requireRole("platform_admin", "org_owner", "project_manager"), validate(schemas.project), ctrl.createProject);
v1Router.get("/projects", ctrl.listProjects);

v1Router.post("/milestones", requireRole("platform_admin", "org_owner", "project_manager"), validate(schemas.milestone), ctrl.createMilestone);
v1Router.get("/milestones", ctrl.listMilestones);

v1Router.post("/tasks", requireRole("platform_admin", "org_owner", "project_manager", "member"), validate(schemas.task), ctrl.createTask);
v1Router.get("/tasks", ctrl.listTasks);

v1Router.post("/comments", requireRole("platform_admin", "org_owner", "project_manager", "member"), validate(schemas.comment), ctrl.createComment);
v1Router.get("/comments", ctrl.listComments);

v1Router.get("/activity", requireRole("platform_admin", "org_owner", "auditor"), ctrl.listActivity);
