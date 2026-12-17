
const mongoose = require("mongoose");
const path = require("path");
const fs = require("fs");

const User = require("../models/User");
const Demo = require("../models/Demo");
const Project = require("../models/Project");
const Comment = require("../models/Comment");
const Message = require("../models/Message");

// =====================================
// ADMIN DASHBOARD STATISTICS
// =====================================
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({
      role: { $ne: "admin" },
    });

    const totalDemos = await Demo.countDocuments();
    const totalProjects = await Project.countDocuments();

    const invitationResult = await Project.aggregate([
      { $unwind: "$invitations" },
      { $match: { "invitations.status": "pending" } },
      { $count: "total" },
    ]);

    const pendingInvitations =
      invitationResult.length > 0 ? invitationResult[0].total : 0;

    const recentUsers = await User.find({
      role: { $ne: "admin" },
    })
      .select("name username email profileImage role createdAt")
      .sort({ createdAt: -1 })
      .limit(5);

    const recentDemos = await Demo.find()
      .populate("artist", "name username profileImage")
      .select("title genre cover audio artist createdAt")
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalDemos,
        totalProjects,
        pendingInvitations,
      },
      recentUsers,
      recentDemos,
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load dashboard statistics.",
    });
  }
};

// =====================================
// GET ALL USERS
// =====================================
const getAllUsers = async (req, res) => {
  try {
    const {
      search = "",
      role = "",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter = {
      role: { $ne: "admin" },
    };

    if (role && ["musician", "producer", "artist"].includes(role)) {
      filter.role = role;
    }

    if (search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { name: searchRegex },
        { username: searchRegex },
        { email: searchRegex },
      ];
    }

    const totalUsers = await User.countDocuments(filter);

    const users = await User.find(filter)
      .select("-password -resetPasswordToken -resetPasswordExpires")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    res.status(200).json({
      success: true,
      users,
      pagination: {
        currentPage,
        totalPages: Math.ceil(totalUsers / perPage),
        totalUsers,
        limit: perPage,
      },
    });
  } catch (error) {
    console.error("Get all users error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch users.",
    });
  }
};

// =====================================
// BLOCK / UNBLOCK USER
// =====================================
const updateUserBlockStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isBlocked } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (typeof isBlocked !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isBlocked must be true or false.",
      });
    }

    const user = await User.findOne({
      _id: id,
      role: { $ne: "admin" },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    user.isBlocked = isBlocked;
    await user.save();

    res.status(200).json({
      success: true,
      message: isBlocked
        ? "User blocked successfully."
        : "User unblocked successfully.",
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        isBlocked: user.isBlocked,
      },
    });
  } catch (error) {
    console.error("Update user block status error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update user status.",
    });
  }
};

// =====================================
// EDIT USER DETAILS
// =====================================
const updateUserDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, username, email, role } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const allowedRoles = ["musician", "producer", "artist"];

    if (!name?.trim() || !username?.trim() || !email?.trim() || !role) {
      return res.status(400).json({
        success: false,
        message: "Name, username, email and role are required.",
      });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const existingUser = await User.findOne({
      _id: { $ne: id },
      $or: [
        { email: normalizedEmail },
        { username: normalizedUsername },
      ],
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email or username is already being used.",
      });
    }

    const user = await User.findOneAndUpdate(
      {
        _id: id,
        role: { $ne: "admin" },
      },
      {
        $set: {
          name: name.trim(),
          username: normalizedUsername,
          email: normalizedEmail,
          role,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password -resetPasswordToken -resetPasswordExpires");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "User details updated successfully.",
      user,
    });
  } catch (error) {
    console.error("Update user details error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or username is already being used.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update user details.",
    });
  }
};

// =====================================
// DELETE UPLOADED DEMO FILES SAFELY
// =====================================
const deleteDemoFiles = async (demos) => {
  const uploadDir = path.resolve(__dirname, "../uploads");

  const filePaths = demos.flatMap((demo) => [
    demo.audio,
    demo.cover,
  ]);

  for (const storedPath of filePaths) {
    if (!storedPath || typeof storedPath !== "string") {
      continue;
    }

    const filename = path.basename(storedPath);

    // Only allow simple filenames from our uploads directory.
    if (
      storedPath.replace(/\\/g, "/") !== `/uploads/${filename}` ||
      filename === "." ||
      filename === ".."
    ) {
      console.warn("Skipped unsafe upload path:", storedPath);
      continue;
    }

    const absolutePath = path.resolve(uploadDir, filename);

    if (!absolutePath.startsWith(uploadDir + path.sep)) {
      console.warn("Skipped path outside uploads directory.");
      continue;
    }

    try {
      await fs.promises.unlink(absolutePath);
    } catch (error) {
      if (error.code !== "ENOENT") {
        console.error("Could not delete uploaded file:", error);
      }
    }
  }
};

// =====================================
// DELETE USER WITH RELATED DATA CLEANUP
// =====================================
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await User.findOne({
      _id: id,
      role: { $ne: "admin" },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found or cannot be deleted.",
      });
    }

    // Do not delete users who own projects.
    const ownedProjects = await Project.countDocuments({
      owner: user._id,
    });

    if (ownedProjects > 0) {
      return res.status(409).json({
        success: false,
        message:
          "This user owns projects. Transfer project ownership before deleting this account.",
        ownedProjects,
      });
    }

    // Find demos uploaded by this user.
    const userDemos = await Demo.find({
      artist: user._id,
    }).select("_id audio cover");

    const demoIds = userDemos.map((demo) => demo._id);

    // Delete comments written by this user and comments on their demos.
    await Comment.deleteMany({
      $or: [
        { user: user._id },
        { demo: { $in: demoIds } },
      ],
    });

    // Delete the user's uploaded demos.
    await Demo.deleteMany({
      artist: user._id,
    });

    // Remove user from project memberships and invitations.
    await Project.updateMany(
      {},
      {
        $pull: {
          members: { user: user._id },
          invitations: {
            $or: [
              { user: user._id },
              { invitedBy: user._id },
            ],
          },
        },
      }
    );

    // Delete messages sent or received by this user.
    await Message.deleteMany({
      $or: [
        { sender: user._id },
        { receiver: user._id },
      ],
    });

    // Delete uploaded audio and cover files.
    await deleteDemoFiles(userDemos);

    // Finally delete the user account.
    await User.deleteOne({
      _id: user._id,
      role: { $ne: "admin" },
    });

    res.status(200).json({
      success: true,
      message:
        "User and related data deleted successfully. Shared projects were preserved.",
      deletedUserId: id,
      deletedDemos: userDemos.length,
    });
  } catch (error) {
    console.error("Delete user error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete user and related data.",
    });
  }
};

// =====================================
// GET ALL DEMOS - ADMIN
// =====================================
const getAllDemos = async (req, res) => {
  try {
    const {
      search = "",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const perPage = Math.min(100, Math.max(1, Number(limit) || 10));

    const filter = {};

    if (search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      const matchingArtists = await User.find({
        $or: [
          { name: searchRegex },
          { username: searchRegex },
        ],
      }).select("_id");

      filter.$or = [
        { title: searchRegex },
        { genre: searchRegex },
        {
          artist: {
            $in: matchingArtists.map((artist) => artist._id),
          },
        },
      ];
    }

    const totalDemos = await Demo.countDocuments(filter);

    const demos = await Demo.find(filter)
      .populate("artist", "name username email profileImage")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * perPage)
      .limit(perPage);

    res.status(200).json({
      success: true,
      demos,
      pagination: {
        currentPage,
        totalPages: Math.ceil(totalDemos / perPage),
        totalDemos,
        limit: perPage,
      },
    });
  } catch (error) {
    console.error("Admin get demos error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch music demos.",
    });
  }
};

// =====================================
// DELETE DEMO - ADMIN
// =====================================
const deleteDemo = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid demo ID.",
      });
    }

    const demo = await Demo.findById(id).select(
      "_id title audio cover"
    );

    if (!demo) {
      return res.status(404).json({
        success: false,
        message: "Demo not found.",
      });
    }

    // Delete comments associated with this demo.
    await Comment.deleteMany({ demo: demo._id });

    // Delete demo database record.
    await Demo.deleteOne({ _id: demo._id });

    // Delete associated audio and cover files.
    await deleteDemoFiles([demo]);

    res.status(200).json({
      success: true,
      message: "Demo and associated comments deleted successfully.",
      deletedDemoId: id,
    });
  } catch (error) {
    console.error("Admin delete demo error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete music demo.",
    });
  }
};

// Get all projects for Admin
const getAllProjects = async (req, res) => {
  try {
    const {
      search = "",
      status = "",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));

    const filter = {};

    if (status && ["open", "in-progress", "completed"].includes(status)) {
      filter.status = status;
    }

    if (search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(escapedSearch, "i");

      const matchingUsers = await User.find({
        $or: [
          { name: regex },
          { username: regex },
          { email: regex },
        ],
      }).select("_id");

      const userIds = matchingUsers.map((user) => user._id);

      filter.$or = [
        { title: regex },
        { genre: regex },
        { owner: { $in: userIds } },
      ];
    }

    const totalProjects = await Project.countDocuments(filter);

    const projects = await Project.find(filter)
      .populate("owner", "name username email profileImage")
      .populate("members.user", "name username profileImage")
      .populate("invitations.user", "name username")
      .populate("invitations.invitedBy", "name username")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit);

    return res.status(200).json({
      success: true,
      projects,
      pagination: {
        currentPage,
        totalPages: Math.ceil(totalProjects / pageLimit),
        totalProjects,
        limit: pageLimit,
      },
    });
  } catch (error) {
    console.error("Admin get projects error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch projects.",
    });
  }
};


// Delete project for Admin
const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
      });
    }

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    // Delete the project
    await Project.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully.",
    });
  } catch (error) {
    console.error("Admin delete project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete project.",
    });
  }
};

// Get all comments for Admin
const getAllComments = async (req, res) => {
  try {
    const {
      search = "",
      page = 1,
      limit = 10,
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));

    const filter = {};

    if (search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(escapedSearch, "i");

      const [matchingUsers, matchingDemos] = await Promise.all([
        User.find({
          $or: [
            { name: regex },
            { username: regex },
            { email: regex },
          ],
        }).select("_id"),

        Demo.find({
          title: regex,
        }).select("_id"),
      ]);

      const userIds = matchingUsers.map((user) => user._id);
      const demoIds = matchingDemos.map((demo) => demo._id);

      filter.$or = [
        { text: regex },
        { user: { $in: userIds } },
        { demo: { $in: demoIds } },
      ];
    }

    const totalComments = await Comment.countDocuments(filter);

    const comments = await Comment.find(filter)
      .populate("user", "name username email profileImage")
      .populate("demo", "title genre artist")
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * pageLimit)
      .limit(pageLimit);

    return res.status(200).json({
      success: true,
      comments,
      pagination: {
        currentPage,
        totalPages: Math.ceil(totalComments / pageLimit),
        totalComments,
        limit: pageLimit,
      },
    });
  } catch (error) {
    console.error("Admin get comments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch comments.",
    });
  }
};


// Delete comment for Admin
const deleteComment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid comment ID.",
      });
    }

    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
    }

    await Comment.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully.",
    });
  } catch (error) {
    console.error("Admin delete comment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete comment.",
    });
  }
};


module.exports = {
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
};
