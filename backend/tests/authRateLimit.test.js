"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const { createRateLimiter } = require("../middleware/authRateLimit");

const createResponse = () => {
  const headers = {};
  return {
    headers,
    statusCode: 200,
    body: null,
    setHeader(name, value) {
      headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
};

const createRequest = (ip, path = "/login") => ({
  ip,
  path,
  baseUrl: "/api/auth",
  socket: { remoteAddress: ip },
});

test("allows requests up to the configured limit", () => {
  const limiter = createRateLimiter({
    windowMs: 60_000,
    max: 2,
    message: "Too many requests",
  });

  let nextCalls = 0;

  for (let index = 0; index < 2; index += 1) {
    const response = createResponse();
    limiter(createRequest("198.51.100.10"), response, () => {
      nextCalls += 1;
    });
    assert.equal(response.statusCode, 200);
  }

  assert.equal(nextCalls, 2);
});

test("blocks requests above the configured limit with HTTP 429", () => {
  const limiter = createRateLimiter({
    windowMs: 60_000,
    max: 1,
    message: "Too many requests",
  });

  const firstResponse = createResponse();
  let nextCalls = 0;
  limiter(createRequest("198.51.100.11"), firstResponse, () => {
    nextCalls += 1;
  });

  const blockedResponse = createResponse();
  limiter(createRequest("198.51.100.11"), blockedResponse, () => {
    nextCalls += 1;
  });

  assert.equal(nextCalls, 1);
  assert.equal(blockedResponse.statusCode, 429);
  assert.equal(blockedResponse.body.message, "Too many requests");
  assert.ok(Number(blockedResponse.headers["Retry-After"]) >= 1);
});

test("tracks different client IP addresses separately", () => {
  const limiter = createRateLimiter({
    windowMs: 60_000,
    max: 1,
    message: "Too many requests",
  });

  const firstResponse = createResponse();
  const secondResponse = createResponse();

  limiter(createRequest("198.51.100.12"), firstResponse, () => {});
  limiter(createRequest("198.51.100.13"), secondResponse, () => {});

  assert.equal(firstResponse.statusCode, 200);
  assert.equal(secondResponse.statusCode, 200);
});
