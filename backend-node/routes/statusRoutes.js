
const express = require("express");
const router = express.Router();

const { getStatuses } = require("../controllers/statusController");
const { protect } = require("../middleware/authMiddleware");

// Protected status API
router.get("/", protect, getStatuses);

module.exports = router;
