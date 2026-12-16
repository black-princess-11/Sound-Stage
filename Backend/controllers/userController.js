
const User = require("../models/User");

// Get all registered musicians
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("name username profileImage bio genres role createdAt")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });

  } catch (error) {
    console.error("Fetch users error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch musicians.",
    });
  }
};

module.exports = { getAllUsers };
