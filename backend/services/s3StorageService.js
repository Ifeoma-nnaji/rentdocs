"use strict";

const {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} = require("@aws-sdk/client-s3");
const { randomUUID } = require("crypto");
const path = require("path");
const fs = require("fs");
const env = require("../config/env.config");
const { validateS3Configuration } = require("./s3Config");

let s3Client;

const getClient = () => {
  validateS3Configuration(env.aws);
  if (!s3Client) {
    // Uses the AWS SDK default credential provider chain; never hard-code credentials.
    s3Client = new S3Client({ region: env.aws.region });
  }
  return s3Client;
};

const getBucket = () => {
  validateS3Configuration(env.aws);
  return env.aws.bucket;
};

const uploadFile = async (file, userId) => {
  if (!file || !file.path || !file.originalname || !userId) {
    throw new Error("A valid upload file and document owner are required.");
  }

  const extension = path.extname(file.originalname).toLowerCase();
  const objectKey = `documents/${userId}/${randomUUID()}${extension}`;

  await getClient().send(new PutObjectCommand({
    Bucket: getBucket(),
    Key: objectKey,
    Body: fs.createReadStream(file.path),
    ContentLength: file.size,
    ContentType: file.mimetype,
    ServerSideEncryption: "AES256",
  }));

  return objectKey;
};

const getFile = async (objectKey) => {
  if (!objectKey) throw new Error("An S3 object key is required.");
  return getClient().send(new GetObjectCommand({
    Bucket: getBucket(),
    Key: objectKey,
  }));
};

const deleteFile = async (objectKey) => {
  if (!objectKey) return;
  await getClient().send(new DeleteObjectCommand({
    Bucket: getBucket(),
    Key: objectKey,
  }));
};

module.exports = { uploadFile, getFile, deleteFile };
