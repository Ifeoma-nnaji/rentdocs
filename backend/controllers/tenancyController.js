"use strict";

const tenancyService = require("../services/tenancyService");

const createTenancy = async (req, res, next) => {
  try {
    const tenancy = await tenancyService.createTenancy(
      req.user.id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Tenancy created successfully",
      data: tenancy,
    });
  } catch (error) {
    next(error);
  }
};

const getTenancies = async (req, res, next) => {
  try {
    const tenancies = await tenancyService.getTenancies(req.user.id);

    res.status(200).json({
      success: true,
      data: tenancies,
    });
  } catch (error) {
    next(error);
  }
};

const getTenancy = async (req, res, next) => {
  try {
    const tenancy = await tenancyService.getTenancy(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      data: tenancy,
    });
  } catch (error) {
    next(error);
  }
};

const updateTenancy = async (req, res, next) => {
  try {
    const tenancy = await tenancyService.updateTenancy(
      req.user.id,
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Tenancy updated successfully",
      data: tenancy,
    });
  } catch (error) {
    next(error);
  }
};

const deleteTenancy = async (req, res, next) => {
  try {
    await tenancyService.deleteTenancy(
      req.user.id,
      req.params.id
    );

    res.status(200).json({
      success: true,
      message: "Tenancy deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTenancy,
  getTenancies,
  getTenancy,
  updateTenancy,
  deleteTenancy,
};