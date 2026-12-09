 "use strict";

const express = require("express");
const router = express.Router();
const controller = require("../controllers/dataRightsController");
const authMiddleware = require("../errors/authMiddleware");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const { submitValidator, reviewValidator } = require("../validators/dataRightsValidator");

router.use(authMiddleware);
router.get("/mine", controller.listMine);
router.post("/", submitValidator, validate, controller.submit);
router.get("/admin", authorize("admin"), controller.listAll);
router.patch("/:id/review", authorize("admin"), reviewValidator, validate, controller.review);

module.exports = router;
