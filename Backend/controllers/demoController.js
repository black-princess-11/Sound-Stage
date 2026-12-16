
const Demo = require("../models/Demo");

// Upload a new music demo
const uploadDemo = async (req, res) => {
  try {
    const { title, genre, description } = req.body;

    if (!title || !genre || !req.files?.audio?.[0]) {
      return res.status(400).json({
        success: false,
        message: "Title, genre and audio file are required.",
      });
    }

    // Temporary artist ID until authentication is connected
    const artistId = req.user?.id;

    if (!artistId) {
      return res.status(401).json({
        success: false,
        message: "Please login before uploading a demo.",
      });
    }

    const demo = await Demo.create({
      title,
      genre,
      description,
      artist: artistId,
      audio: `/uploads/${req.files.audio[0].filename}`,
      cover: req.files.cover?.[0]
        ? `/uploads/${req.files.cover[0].filename}`
        : "",
    });

    res.status(201).json({
      success: true,
      message: "Demo uploaded successfully!",
      demo,
    });
  } catch (error) {
    console.error("Upload demo error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to upload demo.",
      error: error.message,
    });
  }
};

// Get all music demos
const getAllDemos = async (req, res) => {
  try {
    const demos = await Demo.find()
      .populate("artist", "name username email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: demos.length,
      demos,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch demos.",
    });
  }
};

module.exports = {
  uploadDemo,
  getAllDemos,
};
