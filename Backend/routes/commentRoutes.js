
const express = require("express");
const router = express.Router();

const {
  addComment,
  getComments,
  updateComment,
  deleteComment,
} = require("../controllers/commentController");

const authMiddleware = require("../middleware/authMiddleware");

// Get comments for a demo
router.get("/:demoId", getComments);

// Add a comment
router.post("/:demoId", authMiddleware, addComment);

// Update a comment
router.put("/edit/:commentId", authMiddleware, updateComment);

// Delete a comment
router.delete("/delete/:commentId", authMiddleware, deleteComment);

module.exports = router;
