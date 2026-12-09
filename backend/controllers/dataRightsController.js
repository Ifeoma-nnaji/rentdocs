 "use strict";

const service = require("../services/dataRightsService");

const submit = async (req, res, next) => {
  try {
    const request = await service.submitRequest(req.user.id, req.body);
    res.status(201).json({ success: true, message: "Your data rights request has been submitted.", data: request });
  } catch (error) { next(error); }
};

const listMine = async (req, res, next) => {
  try {
    const requests = await service.listMine(req.user.id);
    res.status(200).json({ success: true, data: requests });
  } catch (error) { next(error); }
};

const listAll = async (req, res, next) => {
  try {
    const requests = await service.listAll();
    res.status(200).json({ success: true, data: requests });
  } catch (error) { next(error); }
};

const review = async (req, res, next) => {
  try {
    const request = await service.reviewRequest(Number(req.params.id), req.user.id, req.body);
    res.status(200).json({ success: true, message: "Request review saved.", data: request });
  } catch (error) { next(error); }
};

module.exports = { submit, listMine, listAll, review };
