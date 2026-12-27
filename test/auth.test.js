const { test } = require("node:test");
const assert = require("node:assert");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "test-secret";
const { createToken, requireAuth } = require("../middleware/auth");

// Runs the middleware with a fake request and reports what it did.
const run = (authorization) => {
  const req = { headers: { authorization } };
  const result = { req, nextCalled: false, status: 200 };
  const res = {
    status(code) {
      result.status = code;
      return this;
    },
    json() {},
  };
  requireAuth(req, res, () => {
    result.nextCalled = true;
  });
  return result;
};

test("valid token sets req.userId", () => {
  const result = run(`Bearer ${createToken("user1")}`);
  assert.equal(result.nextCalled, true);
  assert.equal(result.req.userId, "user1");
});

test("missing token is rejected", () => {
  const result = run(undefined);
  assert.equal(result.nextCalled, false);
  assert.equal(result.status, 401);
});

test("token signed with another secret is rejected", () => {
  const forged = jwt.sign({ id: "user1" }, "wrong-secret");
  const result = run(`Bearer ${forged}`);
  assert.equal(result.nextCalled, false);
  assert.equal(result.status, 401);
});

test("expired token is rejected", () => {
  const expired = jwt.sign({ id: "user1" }, "test-secret", { expiresIn: -1 });
  const result = run(`Bearer ${expired}`);
  assert.equal(result.nextCalled, false);
  assert.equal(result.status, 401);
});
