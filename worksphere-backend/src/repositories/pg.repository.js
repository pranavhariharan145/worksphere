import { pool } from "../db/pool.js";

async function createWithAudit(orgId, actorId, action, entity, sql, params, preCheck) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    if (preCheck) await preCheck(client);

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

async function assertRecordInOrg(client, table, id, orgId, label) {
  const { rows } = await client.query(`SELECT 1 FROM ${table} WHERE id = $1 AND org_id = $2`, [id, orgId]);
  if (rows.length === 0) {
    const err = new Error(`${label} not found in this organization`);
    err.status = 404;
    throw err;
  }
}

export const repo = {
  // Automatically assigns creator as org_owner inside the same transaction
  async createOrg(user, d) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const { rows } = await client.query(
        "INSERT INTO organizations (name, slug) VALUES ($1, $2) RETURNING *",
        [d.name, d.slug]
      );
      const org = rows[0];
      await client.query(
        "INSERT INTO memberships (org_id, user_email, user_id, role) VALUES ($1, $2, $3, 'org_owner')",
        [org.id, user.email.toLowerCase(), user.id]
      );
      await client.query(
        "INSERT INTO audit_events (org_id, actor_id, action, entity, entity_id) VALUES ($1, $2, 'created', 'organization', $3)",
        [org.id, user.id, org.id]
      );
      await client.query("COMMIT");
      return org;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },

  listUserOrgs: async (user) => {
    if (user.isPlatformAdmin) return (await pool.query("SELECT * FROM organizations")).rows;
    const { rows } = await pool.query(
      `SELECT o.* FROM organizations o
       JOIN memberships m ON m.org_id = o.id
       WHERE m.user_id = $1 OR lower(m.user_email) = $2`,
      [user.id, user.email.toLowerCase()]
    );
    return rows;
  },

  createMembership: (orgId, user, d) =>
    createWithAudit(orgId, user.id, "created", "membership",
      "INSERT INTO memberships (org_id, user_email, role) VALUES ($1, $2, $3) RETURNING *",
      [orgId, d.userEmail.toLowerCase(), d.role]),
  listMemberships: async (orgId) => (await pool.query("SELECT * FROM memberships WHERE org_id = $1", [orgId])).rows,

  createProject: (orgId, user, d) =>
    createWithAudit(orgId, user.id, "created", "project",
      "INSERT INTO projects (org_id, name) VALUES ($1, $2) RETURNING *", [orgId, d.name]),
  listProjects: async (orgId) => (await pool.query("SELECT * FROM projects WHERE org_id = $1", [orgId])).rows,

  createTask: (orgId, user, d) =>
    createWithAudit(orgId, user.id, "created", "task",
      "INSERT INTO tasks (org_id, project_id, title, status) VALUES ($1, $2, $3, $4) RETURNING *",
      [orgId, d.projectId, d.title, d.status],
      (client) => assertRecordInOrg(client, "projects", d.projectId, orgId, "Project")),
  listTasks: async (orgId) => (await pool.query("SELECT * FROM tasks WHERE org_id = $1", [orgId])).rows,

  createComment: (orgId, user, d) =>
    createWithAudit(orgId, user.id, "created", "comment",
      "INSERT INTO comments (org_id, task_id, author_id, body) VALUES ($1, $2, $3, $4) RETURNING *",
      [orgId, d.taskId, user.id, d.body],
      (client) => assertRecordInOrg(client, "tasks", d.taskId, orgId, "Task")),
  listComments: async (orgId) => (await pool.query("SELECT * FROM comments WHERE org_id = $1", [orgId])).rows,

  createAttachment: (orgId, user, d) =>
    createWithAudit(orgId, user.id, "uploaded", "attachment",
      "INSERT INTO attachments (org_id, task_id, file_name, file_url) VALUES ($1, $2, $3, $4) RETURNING *",
      [orgId, d.taskId, d.fileName, d.fileUrl],
      (client) => assertRecordInOrg(client, "tasks", d.taskId, orgId, "Task")),
  listAttachments: async (orgId) => (await pool.query("SELECT * FROM attachments WHERE org_id = $1", [orgId])).rows,

  listAudit: async (orgId) => (await pool.query("SELECT * FROM audit_events WHERE org_id = $1 ORDER BY created_at DESC", [orgId])).rows,
};
