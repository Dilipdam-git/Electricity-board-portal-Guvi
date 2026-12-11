const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  getConnections,
  getConnectionById,
  updateConnection
} = require("../controllers/connectionController");

// router.get("/", getConnections);
// router.get("/:id", getConnectionById);
// router.put("/:id", updateConnection);
router.get("/", protect, getConnections);
router.get("/:id", protect, getConnectionById);
router.put("/:id", protect, updateConnection);


module.exports = router;