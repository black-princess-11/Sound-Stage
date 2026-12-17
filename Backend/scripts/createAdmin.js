
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("../models/User");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    const adminName = process.env.ADMIN_NAME || "Sound Stage Admin";
    const adminUsername = process.env.ADMIN_USERNAME || "admin";

    if (!adminEmail || !adminPassword) {
      throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required.");
    }

    if (adminPassword.length < 8) {
      throw new Error("Admin password must contain at least 8 characters.");
    }

    const existingAdmin = await User.findOne({
      $or: [
        { email: adminEmail.toLowerCase() },
        { username: adminUsername },
      ],
    });

    if (existingAdmin) {
      console.log("An account with this email or username already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 12);

    await User.create({
      name: adminName,
      username: adminUsername,
      email: adminEmail.toLowerCase(),
      password: hashedPassword,
      role: "admin",
    });

    console.log("Admin account created successfully!");
  } catch (error) {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
