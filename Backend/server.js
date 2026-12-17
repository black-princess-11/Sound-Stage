
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const demoRoutes = require("./routes/demoRoutes");
const userRoutes = require("./routes/userRoutes");
const projectRoutes = require("./routes/projectRoutes");
const commentRoutes = require("./routes/commentRoutes");
const messageRoutes = require("./routes/messageRoutes");
const adminRoutes = require("./routes/adminRoutes");
const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000"
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded audio and cover images
app.use("/uploads", express.static("uploads"));

// Authentication routes
app.use("/api/auth", authRoutes);

// Demo routes
app.use("/api/demos", demoRoutes);
//User routes
app.use("/api/users", userRoutes);
// Project routes
app.use("/api/projects", projectRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/messages", messageRoutes);
//admin routes
app.use("/api/admin", adminRoutes);
// Home route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to Sound Stage API",
    status: "running"
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Sound Stage API is healthy"
  });
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Sound Stage API running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
