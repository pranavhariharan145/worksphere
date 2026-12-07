import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";
import { pool, migrate } from "../db/pool.js";

const app = createApp();
const admin = { "x-user-role": "platform_admin", "x-user-id": "admin-1" };

describe("WorkSphere PostgreSQL Model", () => {
  beforeAll(() => migrate());

  beforeEach(async () => {
    vi.restoreAllMocks();
    await pool.query("TRUNCATE audit_events, attachments, comments, tasks, projects, memberships, organizations CASCADE");
  });

  afterAll(() => pool.end());

  it("1. Success path: creates all 7 normalized entities and audit logs", async () => {
    const org = await request(app).post("/api/v1/organizations").set(admin).send({ name: "Acme", slug: "acme" });
    expect(org.status).toBe(201);
    const orgId = org.body.data.id;

    const mem = await request(app).post(`/api/v1/orgs/${orgId}/memberships`).set(admin).send({ userEmail: "a@b.com", role: "member" });
    expect(mem.status).toBe(201);

    const proj = await request(app).post(`/api/v1/orgs/${orgId}/projects`).set(admin).send({ name: "Launch" });
    expect(proj.status).toBe(201);

    const task = await request(app).post(`/api/v1/orgs/${orgId}/tasks`).set(admin).send({ projectId: proj.body.data.id, title: "Setup DB" });
    expect(task.status).toBe(201);

    const comment = await request(app).post(`/api/v1/orgs/${orgId}/comments`).set(admin).send({ taskId: task.body.data.id, body: "Done" });
    expect(comment.status).toBe(201);

    const att = await request(app).post(`/api/v1/orgs/${orgId}/attachments`).set(admin).send({ taskId: task.body.data.id, fileName: "spec.pdf", fileUrl: "https://example.com/spec.pdf" });
    expect(att.status).toBe(201);

    const audit = await request(app).get(`/api/v1/orgs/${orgId}/audit`).set(admin);
    expect(audit.body.data).toHaveLength(6);
  });

  it("2. Invalid input & duplicate constraint: returns 400 for bad input and 409 for duplicate slug", async () => {
    await request(app).post("/api/v1/organizations").set(admin).send({ name: "Acme", slug: "acme" });
    const dup = await request(app).post("/api/v1/organizations").set(admin).send({ name: "Acme 2", slug: "acme" });
    expect(dup.status).toBe(409);

    const bad = await request(app).post("/api/v1/organizations").set(admin).send({ name: "X", slug: "BAD SLUG" });
    expect(bad.status).toBe(400);
  });

  it("3. Tenant boundary: blocks cross-organization access with 403", async () => {
    const org = await request(app).post("/api/v1/organizations").set(admin).send({ name: "Acme", slug: "acme" });
    const res = await request(app)
      .get(`/api/v1/orgs/${org.body.data.id}/projects`)
      .set({ "x-user-role": "org_owner", "x-org-id": "00000000-0000-0000-0000-000000000000" });
    expect(res.status).toBe(403);
  });

  it("4. Failure path: hides DB details on 500 error", async () => {
    vi.spyOn(pool, "query").mockRejectedValueOnce(new Error("DB_SECRET_LEAK"));
    const res = await request(app).get("/api/v1/organizations").set(admin);
    expect(res.status).toBe(500);
    expect(res.body.error).toBe("Internal server error");
  });
});
