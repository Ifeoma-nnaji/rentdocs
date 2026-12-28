"use strict";

const accountDeletionService = require("../services/accountDeletionService");

const requestDeletion = async (req, res, next) => {
  try {
    const result = await accountDeletionService.requestAccountDeletion(req.body.email);
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return next(error);
  }
};

const verifyDeletion = async (req, res, next) => {
  try {
    const result = await accountDeletionService.verifyAccountDeletionRequest(req.body.token);
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    return next(error);
  }
};

const listDeletionRequests = async (req, res, next) => {
  try {
    const requests = await accountDeletionService.listDeletionRequests(req.query.status);
    return res.status(200).json({ success: true, data: requests });
  } catch (error) {
    return next(error);
  }
};

const reviewDeletionRequest = async (req, res, next) => {
  try {
    const request = await accountDeletionService.reviewDeletionRequest(
      req.params.id,
      req.body.decision
    );
    return res.status(200).json({
      success: true,
      message: `Account deletion request ${req.body.decision}. The account itself has not been deleted.`,
      data: request,
    });
  } catch (error) {
    return next(error);
  }
};

const completeDeletionRequest = async (req, res, next) => {
  try {
    const result = await accountDeletionService.completeDeletionRequest(
      req.params.id,
      req.body.retentionReason,
      req.body.retentionUntil
    );
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  requestDeletion,
  verifyDeletion,
  listDeletionRequests,
  reviewDeletionRequest,
  completeDeletionRequest,
};
