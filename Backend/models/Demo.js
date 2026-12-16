
const mongoose = require("mongoose");

const demoSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    genre: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    audio: {
      type: String,
      required: true,
    },

    cover: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Demo", demoSchema);
