const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { chatWithAI } = require("../controllers/chatController");

// Protected: only logged-in users can use the AI assistant
router.post("/", authMiddleware, chatWithAI);

module.exports = router;
