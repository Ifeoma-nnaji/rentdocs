"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { validateS3Configuration } = require("../services/s3Config");

test("S3 configuration requires both a region and bucket", () => {
  assert.throws(() => validateS3Configuration({ region: "eu-north-1", bucket: "" }), /AWS_REGION and AWS_S3_BUCKET/);
  assert.throws(() => validateS3Configuration({ region: "", bucket: "rentdocs-private-documents" }), /AWS_REGION and AWS_S3_BUCKET/);
  assert.throws(() => validateS3Configuration(null), /AWS_REGION and AWS_S3_BUCKET/);
});

test("S3 configuration accepts a configured region and bucket", () => {
  assert.equal(validateS3Configuration({ region: "eu-north-1", bucket: "rentdocs-private-documents" }), undefined);
});
