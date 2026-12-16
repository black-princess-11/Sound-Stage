
const express = require("express");
const router = express.Router();

const {
  createProject,
  getAllProjects,
  getMyProjects,
  sendInvitation,
  getMyInvitations,
  respondToInvitation,
} = require("../controllers/projectController");

const authMiddleware = require("../middleware/authMiddleware");

// Get all projects
router.get("/", getAllProjects);

// Get logged-in user's projects
router.get("/my-projects", authMiddleware, getMyProjects);

// Create a project
router.post("/", authMiddleware, createProject);

// Get invitations received by logged-in user
router.get("/invitations", authMiddleware, getMyInvitations);

// Send an invitation
router.post("/:projectId/invite", authMiddleware, sendInvitation);

// Accept or reject an invitation
router.put(
  "/:projectId/invitations/:invitationId",
  authMiddleware,
  respondToInvitation
);

module.exports = router;
