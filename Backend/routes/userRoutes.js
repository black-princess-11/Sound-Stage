
const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  getMyProfile,
  updateProfile,
  uploadProfileImage,
} = require("../controllers/userController");

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Get all users
router.get("/", getAllUsers);

// Get logged-in user's profile
router.get("/profile", authMiddleware, getMyProfile);

// Update logged-in user's profile
router.put("/profile", authMiddleware, updateProfile);

// Upload profile image
router.post(
  "/profile/image",
  authMiddleware,
  upload.single("profileImage"),
  uploadProfileImage
);

module.exports = router;
