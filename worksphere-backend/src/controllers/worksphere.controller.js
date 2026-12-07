import { service } from "../services/worksphere.service.js";

const handle = (fn, status = 200) => (req, res, next) => {
  try {
    res.status(status).json({ data: fn(req) });
  } catch (err) {
    next(err);
  }
};

export const ctrl = {
  createOrg: handle((req) => service.createOrg(req.user, req.body), 201),
  listOrgs: handle(() => service.listOrgs()),
  createInvitation: handle((req) => service.createInvitation(req.user, req.body), 201),
  listInvitations: handle(() => service.listInvitations()),
  createTeam: handle((req) => service.createTeam(req.user, req.body), 201),
  listTeams: handle(() => service.listTeams()),
  createProject: handle((req) => service.createProject(req.user, req.body), 201),
  listProjects: handle(() => service.listProjects()),
  createMilestone: handle((req) => service.createMilestone(req.user, req.body), 201),
  listMilestones: handle(() => service.listMilestones()),
  createTask: handle((req) => service.createTask(req.user, req.body), 201),
  listTasks: handle(() => service.listTasks()),
  createComment: handle((req) => service.createComment(req.user, req.body), 201),
  listComments: handle(() => service.listComments()),
  listActivity: handle(() => service.listActivity()),
};
