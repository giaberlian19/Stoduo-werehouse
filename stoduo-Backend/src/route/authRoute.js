const express = require("express");
const router = express.Router();

const authController = require("../controllers/AuthController");

// Endpoint login
router.post("/login", authController.login);

module.exports = router;
