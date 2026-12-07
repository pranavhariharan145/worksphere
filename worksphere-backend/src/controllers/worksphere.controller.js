import { repo } from "../repositories/pg.repository.js";

const send = (fn, code = 200) => async (req, res, next) => {
  try {
    res.status(code).json({ data: await fn(req) });
  } catch (err) {
    next(err);
  }
};

export const ctrl = {
  createOrg: send((r) => repo.createOrg(r.user, r.body), 201),
  listOrgs: send(() => repo.listOrgs()),
  createMembership: send((r) => repo.createMembership(r.params.orgId, r.user, r.body), 201),
  listMemberships: send((r) => repo.listMemberships(r.params.orgId)),
  createProject: send((r) => repo.createProject(r.params.orgId, r.user, r.body), 201),
  listProjects: send((r) => repo.listProjects(r.params.orgId)),
  createTask: send((r) => repo.createTask(r.params.orgId, r.user, r.body), 201),
  listTasks: send((r) => repo.listTasks(r.params.orgId)),
  createComment: send((r) => repo.createComment(r.params.orgId, r.user, r.body), 201),
  listComments: send((r) => repo.listComments(r.params.orgId)),
  createAttachment: send((r) => repo.createAttachment(r.params.orgId, r.user, r.body), 201),
  listAttachments: send((r) => repo.listAttachments(r.params.orgId)),
  listAudit: send((r) => repo.listAudit(r.params.orgId)),
};
