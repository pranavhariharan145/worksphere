import { repo } from "../repositories/pg.repository.js";
import { authService } from "../services/auth.service.js";

const send = (fn, code = 200) => async (req, res, next) => {
  try {
    res.status(code).json({ data: await fn(req) });
  } catch (err) {
    next(err);
  }
};

export const ctrl = {
  register: send((r) => authService.register(r.body), 201),
  login: send((r) => authService.login(r.body), 200),
  refresh: send((r) => authService.refresh(r.body.refreshToken), 200),
  logout: async (req, res, next) => {
    try {
      await authService.logout(req.body.refreshToken);
      res.status(200).json({ data: { loggedOut: true } });
    } catch (err) {
      next(err);
    }
  },
  me: (req, res) => res.json({ data: req.user }),

  createOrg: send((r) => repo.createOrg(r.user, r.body), 201),
  listOrgs: send((r) => repo.listUserOrgs(r.user)),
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
