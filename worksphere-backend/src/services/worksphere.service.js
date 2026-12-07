import { randomUUID } from "node:crypto";
import { db } from "../repositories/db.js";

function fail(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function logActivity(actorId, action, entity, entityId) {
  db.activity.push({
    id: randomUUID(),
    actorId,
    action,
    entity,
    entityId,
    createdAt: new Date().toISOString(),
  });
}

export const service = {
  createOrg(user, data) {
    const org = { id: randomUUID(), name: data.name };
    db.organizations.push(org);
    logActivity(user.id, "created", "organization", org.id);
    return org;
  },
  listOrgs: () => db.organizations,

  createInvitation(user, data) {
    if (!db.organizations.some((o) => o.id === data.orgId)) throw fail(404, "Organization not found");
    if (db.invitations.some((i) => i.orgId === data.orgId && i.email === data.email)) {
      throw fail(409, "User already invited");
    }
    const inv = { id: randomUUID(), ...data, status: "pending" };
    db.invitations.push(inv);
    logActivity(user.id, "invited", "invitation", inv.id);
    return inv;
  },
  listInvitations: () => db.invitations,

  createTeam(user, data) {
    if (!db.organizations.some((o) => o.id === data.orgId)) throw fail(404, "Organization not found");
    const team = { id: randomUUID(), ...data };
    db.teams.push(team);
    logActivity(user.id, "created", "team", team.id);
    return team;
  },
  listTeams: () => db.teams,

  createProject(user, data) {
    if (!db.organizations.some((o) => o.id === data.orgId)) throw fail(404, "Organization not found");
    const project = { id: randomUUID(), ...data };
    db.projects.push(project);
    logActivity(user.id, "created", "project", project.id);
    return project;
  },
  listProjects: () => db.projects,

  createMilestone(user, data) {
    if (!db.projects.some((p) => p.id === data.projectId)) throw fail(404, "Project not found");
    const milestone = { id: randomUUID(), ...data, status: "open" };
    db.milestones.push(milestone);
    logActivity(user.id, "created", "milestone", milestone.id);
    return milestone;
  },
  listMilestones: () => db.milestones,

  createTask(user, data) {
    if (!db.projects.some((p) => p.id === data.projectId)) throw fail(404, "Project not found");
    const task = { id: randomUUID(), ...data };
    db.tasks.push(task);
    logActivity(user.id, "created", "task", task.id);
    return task;
  },
  listTasks: () => db.tasks,

  createComment(user, data) {
    if (!db.tasks.some((t) => t.id === data.taskId)) throw fail(404, "Task not found");
    const comment = { id: randomUUID(), authorId: user.id, ...data };
    db.comments.push(comment);
    logActivity(user.id, "commented", "comment", comment.id);
    return comment;
  },
  listComments: () => db.comments,

  listActivity: () => db.activity,
};
