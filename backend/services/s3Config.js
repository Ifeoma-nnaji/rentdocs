"use strict";

const validateS3Configuration = (aws) => {
  if (!aws || !aws.region || !aws.bucket) {
    throw new Error("AWS S3 configuration is incomplete. Set AWS_REGION and AWS_S3_BUCKET.");
  }
};

module.exports = { validateS3Configuration };
