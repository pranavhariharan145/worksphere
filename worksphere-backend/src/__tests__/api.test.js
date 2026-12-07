import { describe, it, expect, beforeEach, vi } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";
import { db } from "../repositories/db.js";
import { service } from "../services/worksphere.service.js";

const app = createApp();
const owner = { "x-user-role": "org_owner", "x-user-id": "owner-1" };

describe("WorkSphere /api/v1", () => {
  beforeEach(() => {
    db.reset();
    vi.restoreAllMocks();
  });

  it("1. Success path: creates all 8 resources and logs activity", async () => {
    const org = await request(app).post("/api/v1/organizations").set(owner).send({ name: "Acme" });
    expect(org.status).toBe(201);
    const orgId = org.body.data.id;

    const inv = await request(app).post("/api/v1/invitations").set(owner).send({ orgId, email: "a@b.com", role: "member" });
    expect(inv.status).toBe(201);

    const team = await request(app).post("/api/v1/teams").set(owner).send({ orgId, name: "Core" });
    expect(team.status).toBe(201);

    const proj = await request(app).post("/api/v1/projects").set(owner).send({ orgId, name: "Launch" });
    expect(proj.status).toBe(201);
    const projectId = proj.body.data.id;

    const ms = await request(app).post("/api/v1/milestones").set(owner).send({ projectId, title: "M1" });
    expect(ms.status).toBe(201);

    const task = await request(app).post("/api/v1/tasks").set(owner).send({ projectId, title: "Build API" });
    expect(task.status).toBe(201);
    const taskId = task.body.data.id;

    const comment = await request(app).post("/api/v1/comments").set(owner).send({ taskId, body: "Done" });
    expect(comment.status).toBe(201);

    const activity = await request(app).get("/api/v1/activity").set(owner);
    expect(activity.status).toBe(200);
    expect(activity.body.data).toHaveLength(7);
  });

  it("2. Invalid input: rejects bad email with 400", async () => {
    const res = await request(app)
      .post("/api/v1/invitations")
      .set(owner)
      .send({ orgId: "1", email: "bad-email", role: "member" });
    expect(res.status).toBe(400);
  });

  it("3. Authorization boundary: blocks missing role (401) and member creating orgs (403)", async () => {
    const noAuth = await request(app).get("/api/v1/organizations");
    expect(noAuth.status).toBe(401);

    const forbidden = await request(app)
      .post("/api/v1/organizations")
      .set({ "x-user-role": "member" })
      .send({ name: "Hack" });
    expect(forbidden.status).toBe(403);
  });

  it("4. Failure path: hides internal error details on 500", async () => {
    vi.spyOn(service, "listOrgs").mockImplementationOnce(() => {
      throw new Error("SECRET_DB_PASSWORD_LEAK");
    });
    const res = await request(app).get("/api/v1/organizations").set(owner);
    expect(res.status).toBe(500);
    expect(res.body.error).toBe("Internal server error");
    expect(JSON.stringify(res.body)).not.toContain("SECRET_DB_PASSWORD_LEAK");
  });
});
