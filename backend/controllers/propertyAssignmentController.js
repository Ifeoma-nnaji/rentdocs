"use strict";

const propertyAssignmentService = require("../services/propertyAssignmentService");

const createAssignment = async (req, res, next) => {
  try {
    const assignment = await propertyAssignmentService.createAssignment(
      req.user.id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Property assigned successfully",
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
};

const getAssignments = async (req, res, next) => {
  try {
    const assignments = await propertyAssignmentService.getAssignments(
      req.user.id
    );

    res.status(200).json({
      success: true,
      data: assignments,
    });
  } catch (error) {
    next(error);
  }
};

const getAssignment = async (req, res, next) => {
  try {
    const assignment = await propertyAssignmentService.getAssignment(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
};

const updateAssignment = async (req, res, next) => {
  try {
    const assignment = await propertyAssignmentService.updateAssignment(
      req.user.id,
      req.params.id,
      req.body.permissions
    );

    res.status(200).json({
      success: true,
      message: "Assignment permissions updated successfully",
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
};

const revokeAssignment = async (req, res, next) => {
  try {
    const assignment = await propertyAssignmentService.revokeAssignment(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      message: "Property assignment revoked successfully",
      data: assignment,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAssignment,
  getAssignments,
  getAssignment,
  updateAssignment,
  revokeAssignment,
};
