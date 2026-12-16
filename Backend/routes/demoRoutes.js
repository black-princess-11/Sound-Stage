
const express = require("express");
const router = express.Router();

const {
  uploadDemo,
  getAllDemos,
} = require("../controllers/demoController");

const upload = require("../middleware/uploadMiddleware");
const authMiddleware = require("../middleware/authMiddleware");
router.get("/", getAllDemos);

router.post(
  "/upload",
  authMiddleware,
  upload.fields([
    { name: "audio", maxCount: 1 },
    { name: "cover", maxCount: 1 },
  ]),
  uploadDemo
);

module.exports = router;
