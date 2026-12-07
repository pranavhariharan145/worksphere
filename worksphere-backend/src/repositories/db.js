export const db = {
  organizations: [],
  invitations: [],
  teams: [],
  projects: [],
  milestones: [],
  tasks: [],
  comments: [],
  activity: [],
  reset() {
    this.organizations = [];
    this.invitations = [];
    this.teams = [];
    this.projects = [];
    this.milestones = [];
    this.tasks = [];
    this.comments = [];
    this.activity = [];
  },
};
