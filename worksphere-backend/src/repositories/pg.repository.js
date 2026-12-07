import { pool } from "../db/pool.js";

// Runs insert + audit event atomically inside one PostgreSQL transaction
async function createWithAudit(orgId, actorId, action, entity, sql, params) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(sql, params);
    const record = rows[0];
    const tenantId = orgId || record.id;

    await client.query(
      "INSERT INTO audit_events (org_id, actor_id, action, entity, entity_id) VALUES ($1, $2, $3, $4, $5)",
      [tenantId, actorId, action, entity, record.id]
    );
    await client.query("COMMIT");
    return record;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export const repo = {
  createOrg: (user, d) =>
    createWithAudit(null, user.id, "created", "organization",
      "INSERT INTO organizations (name, slug) VALUES ($1, $2) RETURNING *", [d.name, d.slug]),
  listOrgs: async () => (await pool.query("SELECT * FROM organizations")).rows,

  createMembership: (orgId, user, d) =>
    createWithAudit(orgId, user.id, "created", "membership",
      "INSERT INTO memberships (org_id, user_email, role) VALUES ($1, $2, $3) RETURNING *", [orgId, d.userEmail, d.role]),
  listMemberships: async (orgId) => (await pool.query("SELECT * FROM memberships WHERE org_id = $1", [orgId])).rows,

  createProject: (orgId, user, d) =>
    createWithAudit(orgId, user.id, "created", "project",
      "INSERT INTO projects (org_id, name) VALUES ($1, $2) RETURNING *", [orgId, d.name]),
  listProjects: async (orgId) => (await pool.query("SELECT * FROM projects WHERE org_id = $1", [orgId])).rows,

  createTask: (orgId, user, d) =>
    createWithAudit(orgId, user.id, "created", "task",
      "INSERT INTO tasks (org_id, project_id, title, status) VALUES ($1, $2, $3, $4) RETURNING *", [orgId, d.projectId, d.title, d.status]),
  listTasks: async (orgId) => (await pool.query("SELECT * FROM tasks WHERE org_id = $1", [orgId])).rows,

  createComment: (orgId, user, d) =>
    createWithAudit(orgId, user.id, "created", "comment",
      "INSERT INTO comments (org_id, task_id, author_id, body) VALUES ($1, $2, $3, $4) RETURNING *", [orgId, d.taskId, user.id, d.body]),
  listComments: async (orgId) => (await pool.query("SELECT * FROM comments WHERE org_id = $1", [orgId])).rows,

  createAttachment: (orgId, user, d) =>
    createWithAudit(orgId, user.id, "uploaded", "attachment",
      "INSERT INTO attachments (org_id, task_id, file_name, file_url) VALUES ($1, $2, $3, $4) RETURNING *", [orgId, d.taskId, d.fileName, d.fileUrl]),
  listAttachments: async (orgId) => (await pool.query("SELECT * FROM attachments WHERE org_id = $1", [orgId])).rows,

  listAudit: async (orgId) => (await pool.query("SELECT * FROM audit_events WHERE org_id = $1 ORDER BY created_at DESC", [orgId])).rows,
};
