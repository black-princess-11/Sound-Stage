
const Comment = require("../models/Comment");
const Demo = require("../models/Demo");

// Add a comment to a demo
exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const { demoId } = req.params;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty.",
      });
    }

    const demo = await Demo.findById(demoId);

    if (!demo) {
      return res.status(404).json({
        success: false,
        message: "Demo not found.",
      });
    }

    const comment = await Comment.create({
      demo: demoId,
      user: req.user.id,
      text: text.trim(),
    });

    await comment.populate("user", "name username profileImage");

    res.status(201).json({
      success: true,
      message: "Comment added successfully.",
      comment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get all comments for a demo
exports.getComments = async (req, res) => {
  try {
    const { demoId } = req.params;

    const demo = await Demo.findById(demoId);

    if (!demo) {
      return res.status(404).json({
        success: false,
        message: "Demo not found.",
      });
    }

    const comments = await Comment.find({ demo: demoId })
      .populate("user", "name username profileImage")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: comments.length,
      comments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update your own comment
exports.updateComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty.",
      });
    }

    const comment = await Comment.findOne({
      _id: commentId,
      user: req.user.id,
    });

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found or you are not authorized.",
      });
    }

    comment.text = text.trim();
    await comment.save();

    await comment.populate("user", "name username profileImage");

    res.status(200).json({
      success: true,
      message: "Comment updated successfully.",
      comment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete your own comment
exports.deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await Comment.findOneAndDelete({
      _id: commentId,
      user: req.user.id,
    });

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found or you are not authorized.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Comment deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
