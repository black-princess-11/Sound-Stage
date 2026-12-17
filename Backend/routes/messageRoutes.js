
const express = require("express");
const router = express.Router();

const {
  sendMessage,
  getConversation,
  getConversations,
  deleteMessageForMe,
  deleteMessageForEveryone,
  deleteConversation,
} = require("../controllers/messageController");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/conversations", authMiddleware, getConversations);

router.delete("/conversation/:userId", authMiddleware, deleteConversation);

router.delete("/:messageId/everyone", authMiddleware, deleteMessageForEveryone);
router.delete("/:messageId", authMiddleware, deleteMessageForMe);

router.get("/:userId", authMiddleware, getConversation);
router.post("/", authMiddleware, sendMessage);

module.exports = router;
