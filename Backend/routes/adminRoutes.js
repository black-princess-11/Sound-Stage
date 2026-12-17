
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
  getDashboardStats,
  getAllUsers,
  updateUserBlockStatus,
  updateUserDetails,
  deleteUser,
  getAllDemos,
  deleteDemo,
  getAllProjects,
  deleteProject,
  getAllComments,
  deleteComment,
} = require("../controllers/adminController");

// All routes below require admin authentication.
router.use(authMiddleware, adminMiddleware);

// Dashboard statistics
router.get("/dashboard-stats", getDashboardStats);

// User management
router.get("/users", getAllUsers);
router.patch("/users/:id/status", updateUserBlockStatus);
router.put("/users/:id", updateUserDetails);
router.delete("/users/:id", deleteUser);

// Music demo management
router.get("/demos", getAllDemos);
router.delete("/demos/:id", deleteDemo);

// Project Management
router.get("/projects", getAllProjects);
router.delete("/projects/:id", deleteProject);

// Comment Management
router.get("/comments", getAllComments);
router.delete("/comments/:id", deleteComment);

module.exports = router;
