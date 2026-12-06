"use strict";

const maintenanceService = require("../services/maintenanceService");

const createMaintenanceIssue = async (req, res, next) => {
  try {
    const issue = await maintenanceService.createMaintenanceIssue(
      req.user,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Maintenance issue created successfully",
      issue,
    });
  } catch (error) {
    next(error);
  }
};

const getMaintenanceIssues = async (req, res, next) => {
  try {
    const issues = await maintenanceService.getMaintenanceIssues(req.user);

    res.status(200).json({
      success: true,
      issues,
    });
  } catch (error) {
    next(error);
  }
};

const getMaintenanceIssue = async (req, res, next) => {
  try {
    const issue = await maintenanceService.getMaintenanceIssue(
      req.user,
      req.params.issueId
    );

    res.status(200).json({
      success: true,
      issue,
    });
  } catch (error) {
    next(error);
  }
};

const updateMaintenanceIssue = async (req, res, next) => {
  try {
    const issue = await maintenanceService.updateMaintenanceIssue(
      req.user,
      req.params.issueId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Maintenance issue updated successfully",
      issue,
    });
  } catch (error) {
    next(error);
  }
};

const deleteMaintenanceIssue = async (req, res, next) => {
  try {
    await maintenanceService.deleteMaintenanceIssue(
      req.user,
      req.params.issueId
    );

    res.status(200).json({
      success: true,
      message: "Maintenance issue deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createMaintenanceIssue,
  getMaintenanceIssues,
  getMaintenanceIssue,
  updateMaintenanceIssue,
  deleteMaintenanceIssue,
};