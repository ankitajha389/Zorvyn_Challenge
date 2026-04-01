const express = require("express");
const router = express.Router();
const controller = require("../controllers/dashboardController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.get("/", protect, authorize("analyst"), controller.getSummary);

module.exports = router;
