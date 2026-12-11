
const express = require("express");
const router = express.Router();

const { loginUser } = require("../controllers/authController");

router.post("/login", loginUser);
// router.get("/", protect, getConnections);
// router.get("/:id", protect, getConnectionById);
// router.put("/:id", protect, updateConnection);
module.exports = router;
