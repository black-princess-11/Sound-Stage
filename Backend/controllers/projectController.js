
const Project = require("../models/Project");
const User = require("../models/User");

// Create a project
const createProject = async (req, res) => {
  try {
    const { title, description, genre } = req.body;

    if (!title || !genre) {
      return res.status(400).json({
        success: false,
        message: "Project title and genre are required.",
      });
    }

    const project = await Project.create({
      title,
      description,
      genre,
      owner: req.user.id,
      members: [{ user: req.user.id, role: "owner" }],
    });

    const populatedProject = await Project.findById(project._id)
      .populate("owner", "name username profileImage")
      .populate("members.user", "name username profileImage");

    res.status(201).json({
      success: true,
      message: "Project created successfully.",
      project: populatedProject,
    });
  } catch (error) {
    console.error("Create project error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create project.",
    });
  }
};

// Get all projects
const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("owner", "name username profileImage")
      .populate("members.user", "name username profileImage")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("Fetch projects error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch projects.",
    });
  }
};

// Get logged-in user's projects
const getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      owner: req.user.id,
    })
      .populate("owner", "name username profileImage")
      .populate("members.user", "name username profileImage")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("My projects error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch your projects.",
    });
  }
};

// Send a project invitation
const sendInvitation = async (req, res) => {
  try {
    const { userId } = req.body;
    const { projectId } = req.params;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "Please select a musician to invite.",
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    // Only the project owner can invite members
    if (project.owner.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Only the project owner can send invitations.",
      });
    }

    if (userId === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot invite yourself.",
      });
    }

    const invitedUser = await User.findById(userId);

    if (!invitedUser) {
      return res.status(404).json({
        success: false,
        message: "Musician not found.",
      });
    }

    const alreadyMember = project.members.some(
      (member) => member.user.toString() === userId
    );

    if (alreadyMember) {
      return res.status(400).json({
        success: false,
        message: "This musician is already a project member.",
      });
    }

    const existingInvitation = project.invitations.find(
      (invitation) =>
        invitation.user.toString() === userId &&
        invitation.status === "pending"
    );

    if (existingInvitation) {
      return res.status(400).json({
        success: false,
        message: "An invitation is already pending.",
      });
    }

    project.invitations.push({
      user: userId,
      invitedBy: req.user.id,
      status: "pending",
    });

    await project.save();

    res.status(201).json({
      success: true,
      message: "Project invitation sent successfully.",
    });
  } catch (error) {
    console.error("Send invitation error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send invitation.",
    });
  }
};

// Get invitations received by logged-in user
const getMyInvitations = async (req, res) => {
  try {
    const projects = await Project.find({
      "invitations.user": req.user.id,
    })
      .populate("owner", "name username profileImage")
      .populate("invitations.user", "name username profileImage")
      .populate("invitations.invitedBy", "name username profileImage");

    const invitations = [];

    projects.forEach((project) => {
      project.invitations.forEach((invitation) => {
        if (invitation.user?._id.toString() === req.user.id) {
          invitations.push({
            _id: invitation._id,
            project: {
              _id: project._id,
              title: project.title,
              genre: project.genre,
              description: project.description,
              owner: project.owner,
            },
            invitedBy: invitation.invitedBy,
            status: invitation.status,
            createdAt: invitation.createdAt,
          });
        }
      });
    });

    res.status(200).json({
      success: true,
      count: invitations.length,
      invitations,
    });
  } catch (error) {
    console.error("Fetch invitations error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch invitations.",
    });
  }
};

// Accept or reject an invitation
const respondToInvitation = async (req, res) => {
  try {
    const { projectId, invitationId } = req.params;
    const { status } = req.body;

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Response must be accepted or rejected.",
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    const invitation = project.invitations.id(invitationId);

    if (!invitation || invitation.user.toString() !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: "Invitation not found.",
      });
    }

    if (invitation.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "This invitation has already been answered.",
      });
    }

    invitation.status = status;

    if (status === "accepted") {
      project.members.push({
        user: req.user.id,
        role: "collaborator",
      });
    }

    await project.save();

    res.status(200).json({
      success: true,
      message:
        status === "accepted"
          ? "You joined the project successfully!"
          : "Invitation rejected.",
    });
  } catch (error) {
    console.error("Invitation response error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to respond to invitation.",
    });
  }
};

module.exports = {
  createProject,
  getAllProjects,
  getMyProjects,
  sendInvitation,
  getMyInvitations,
  respondToInvitation,
};
