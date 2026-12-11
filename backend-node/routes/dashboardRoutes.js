
const express = require("express");
const router = express.Router();

const {
  getMonthlyStatistics
} = require("../controllers/dashboardController");

const { protect } = require("../middleware/authMiddleware");

// Protected dashboard statistics API
router.get("/monthly-by-status", protect, getMonthlyStatistics);

module.exports = router;
