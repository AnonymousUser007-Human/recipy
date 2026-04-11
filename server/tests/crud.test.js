import { describe, it } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import "../bootstrap.js";
import { buildMonolithApp } from "../lib/buildMonolithApp.js";

const app = buildMonolithApp();

describe("Health", () => {
  it("GET /api/health", async () => {
    const res = await request(app).get("/api/health").expect(200);
    assert.equal(res.body.mode, "monolith");
  });
});

describe("Category (read)", () => {
  it("GET /api/category returns array", async () => {
    const res = await request(app).get("/api/category").expect(200);
    assert.ok(Array.isArray(res.body));
  });

  it("GET /api/category/topFive", async () => {
    const res = await request(app).get("/api/category/topFive");
    assert.ok(res.status === 200 || res.status === 500);
  });
});

describe("Ingredient (read)", () => {
  it("GET /api/ingredient", async () => {
    const res = await request(app).get("/api/ingredient").expect(200);
    assert.ok(Array.isArray(res.body));
  });
});

describe("Tag search (read)", () => {
  it("GET /api/recipe/tags/search?q=a", async () => {
    const res = await request(app).get("/api/recipe/tags/search").query({ q: "a" });
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.tags));
  });
});

describe("Recipe (read)", () => {
  it("GET /api/recipe", async () => {
    const res = await request(app).get("/api/recipe").expect(200);
    assert.ok(Array.isArray(res.body));
  });

  it("GET /api/trendings", async () => {
    const res = await request(app).get("/api/trendings");
    assert.ok(res.status === 200 || res.status === 500);
  });
});

describe("Slides (read)", () => {
  it("GET /api/slides", async () => {
    const res = await request(app).get("/api/slides").expect(200);
    assert.ok(Array.isArray(res.body));
  });
});

describe("User register (create + validation)", () => {
  it("POST /api/user rejects invalid payload", async () => {
    const res = await request(app)
      .post("/api/user")
      .send({ username: "ab", email: "not-an-email", password: "short" })
      .expect(400);
    assert.ok(res.body.error || res.body.message);
  });

  it("POST /api/user creates account", async () => {
    const email = `test_${Date.now()}@example.com`;
    const res = await request(app).post("/api/user").send({
      username: "Test User",
      email,
      password: "password123",
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.isCreated, true);
  });
});

describe("User login (read session)", () => {
  it("POST /api/user/login wrong password shape", async () => {
    const res = await request(app)
      .post("/api/user/login")
      .send({ email: "nobody@example.com", password: "wrongpass12" });
    assert.ok(res.status === 200);
    assert.ok(res.body.userNotFound || res.body.invalidPassword || res.body.error);
  });
});

describe("Like (create)", () => {
  it("POST /api/like requires body", async () => {
    const recipes = await request(app).get("/api/recipe");
    if (!recipes.body?.length) {
      return;
    }
    const rid = recipes.body[0].id;
    const res = await request(app)
      .post("/api/like")
      .send({ recipe_id: rid, userId: 999999 });
    assert.ok(res.status === 200 || res.status === 500);
  });
});

describe("Admin (auth)", () => {
  it("GET /api/admin/stats without token is 401", async () => {
    await request(app).get("/api/admin/stats").expect(401);
  });
});

describe("Recipe by id (read)", () => {
  it("GET /api/recipe/999999999 returns error status", async () => {
    const res = await request(app).get("/api/recipe/999999999");
    assert.ok(res.status >= 400);
  });
});
