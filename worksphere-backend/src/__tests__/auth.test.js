import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";
import { pool, migrate } from "../db/pool.js";

const app = createApp();

describe("Assessment 04: Authentication, Token Rotation & RBAC", () => {
  beforeAll(() => migrate());

  beforeEach(async () => {
    vi.restoreAllMocks();
    await pool.query("TRUNCATE refresh_tokens, audit_events, attachments, comments, tasks, projects, memberships, organizations, users CASCADE");
  });

  afterAll(() => pool.end());

  it("1. Main success path: register, login, access protected route, rotate refresh token, and logout", async () => {
    const reg = await request(app).post("/api/v1/auth/register").send({
      email: "owner@acme.com",
      password: "Password123!",
      fullName: "Alice Owner",
    });
    expect(reg.status).toBe(201);
    expect(reg.body.data.accessToken).toBeDefined();

    const login = await request(app).post("/api/v1/auth/login").send({
      email: "owner@acme.com",
      password: "Password123!",
    });
    expect(login.status).toBe(200);
    const { accessToken, refreshToken } = login.body.data;

    // Access protected endpoint with Bearer JWT
    const me = await request(app).get("/api/v1/auth/me").set("Authorization", `Bearer ${accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe("owner@acme.com");

    // Rotate refresh token
    const rotated = await request(app).post("/api/v1/auth/refresh").send({ refreshToken });
    expect(rotated.status).toBe(200);
    expect(rotated.body.data.refreshToken).not.toBe(refreshToken);

    // Replay of old rotated token triggers family revocation (401)
    const replay = await request(app).post("/api/v1/auth/refresh").send({ refreshToken });
    expect(replay.status).toBe(401);

    // Subsequent use of the newer token in that compromised family also fails (401)
    const afterCompromise = await request(app).post("/api/v1/auth/refresh").send({ refreshToken: rotated.body.data.refreshToken });
    expect(afterCompromise.status).toBe(401);

    // Fresh login + logout revokes token
    const login2 = await request(app).post("/api/v1/auth/login").send({ email: "owner@acme.com", password: "Password123!" });
    const out = await request(app).post("/api/v1/auth/logout").send({ refreshToken: login2.body.data.refreshToken });
    expect(out.status).toBe(200);
    const afterLogout = await request(app).post("/api/v1/auth/refresh").send({ refreshToken: login2.body.data.refreshToken });
    expect(afterLogout.status).toBe(401);
  });

  it("2. Invalid input & bad credentials: rejects wrong password (401) and short password (400)", async () => {
    await request(app).post("/api/v1/auth/register").send({
      email: "user@acme.com",
      password: "Password123!",
      fullName: "Bob User",
    });

    const badPass = await request(app).post("/api/v1/auth/login").send({
      email: "user@acme.com",
      password: "WrongPassword!",
    });
    expect(badPass.status).toBe(401);

    const badReg = await request(app).post("/api/v1/auth/register").send({
      email: "bad@acme.com",
      password: "123",
      fullName: "Short",
    });
    expect(badReg.status).toBe(400);
  });

  it("3. Server-side RBAC & record-level tenant boundary: enforces roles and blocks cross-tenant IDOR", async () => {
    // Owner A creates Org A and Project A
    const ownerA = await request(app).post("/api/v1/auth/register").send({ email: "a@acme.com", password: "Password123!", fullName: "Owner A" });
    const tokenA = ownerA.body.data.accessToken;
    const orgA = await request(app).post("/api/v1/organizations").set("Authorization", `Bearer ${tokenA}`).send({ name: "Org A", slug: "org-a" });
    const orgAId = orgA.body.data.id;
    const projA = await request(app).post(`/api/v1/orgs/${orgAId}/projects`).set("Authorization", `Bearer ${tokenA}`).send({ name: "Secret Project" });

    // Invite Member M to Org A
    const member = await request(app).post("/api/v1/auth/register").send({ email: "m@acme.com", password: "Password123!", fullName: "Member M" });
    const tokenM = member.body.data.accessToken;
    await request(app).post(`/api/v1/orgs/${orgAId}/memberships`).set("Authorization", `Bearer ${tokenA}`).send({ userEmail: "m@acme.com", role: "member" });

    // Member cannot create projects (403)
    const forbiddenProj = await request(app).post(`/api/v1/orgs/${orgAId}/projects`).set("Authorization", `Bearer ${tokenM}`).send({ name: "Unauthorized" });
    expect(forbiddenProj.status).toBe(403);

    // Owner B creates Org B, tries to create a task in Org B referencing Org A's projectId -> blocked (404)
    const ownerB = await request(app).post("/api/v1/auth/register").send({ email: "b@beta.com", password: "Password123!", fullName: "Owner B" });
    const tokenB = ownerB.body.data.accessToken;
    const orgB = await request(app).post("/api/v1/organizations").set("Authorization", `Bearer ${tokenB}`).send({ name: "Org B", slug: "org-b" });
    const crossTask = await request(app)
      .post(`/api/v1/orgs/${orgB.body.data.id}/tasks`)
      .set("Authorization", `Bearer ${tokenB}`)
      .send({ projectId: projA.body.data.id, title: "Cross-tenant task" });
    expect(crossTask.status).toBe(404);
  });

  it("4. Failure path: hides internal details on unexpected 500 error", async () => {
    vi.spyOn(pool, "query").mockRejectedValueOnce(new Error("JWT_SECRET=leaked"));
    const res = await request(app).post("/api/v1/auth/login").send({ email: "x@y.com", password: "Password123!" });
    expect(res.status).toBe(500);
    expect(res.body.error).toBe("Internal server error");
    expect(JSON.stringify(res.body)).not.toContain("JWT_SECRET");
  });
});
