"use strict";

const analysisService = require("../services/analysisService");

const createAnalysis = async (req, res, next) => {
  try {
    const analysis = await analysisService.createAnalysis(
      req.user.id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Analysis created successfully",
      data: analysis,
    });
  } catch (error) {
    next(error);
  }
};

const getAnalyses = async (req, res, next) => {
  try {
    const analyses = await analysisService.getAnalyses(req.user.id);

    res.status(200).json({
      success: true,
      data: analyses,
    });
  } catch (error) {
    next(error);
  }
};

const getAnalysis = async (req, res, next) => {
  try {
    const analysis = await analysisService.getAnalysis(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    next(error);
  }
};

const deleteAnalysis = async (req, res, next) => {
  try {
    await analysisService.deleteAnalysis(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      message: "Analysis deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAnalysis,
  getAnalyses,
  getAnalysis,
  deleteAnalysis,
};