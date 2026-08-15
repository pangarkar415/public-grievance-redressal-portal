const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const authMiddleware = require("../middleware/authMiddleware");
const { cloudinary, isConfigured } = require("../config/cloudinary");

// Files are held in memory just long enough to stream to Cloudinary — nothing
// is written to local disk, so uploads survive redeploys on stateless hosts.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /\.(jpe?g|png|gif|webp|pdf)$/i.test(file.originalname);
    if (allowed) cb(null, true);
    else cb(new Error("Only images (jpg, png, gif, webp) and PDF are allowed."));
  },
});

function uploadBufferToCloudinary(buffer, originalname) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "grievance-portal",
        resource_type: path.extname(originalname).toLowerCase() === ".pdf" ? "raw" : "image",
      },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });
}

router.post("/image", authMiddleware, (req, res, next) => {
  upload.single("attachment")(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: "File too large. Maximum size is 5MB." });
      }
      if (err.message) {
        return res.status(400).json({ message: err.message });
      }
      return res.status(500).json({ message: "Upload failed" });
    }
    next();
  });
}, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    if (!isConfigured) {
      return res.status(503).json({
        message: "File storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.",
      });
    }
    const result = await uploadBufferToCloudinary(req.file.buffer, req.file.originalname);
    res.status(200).json({ url: result.secure_url });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ message: err.message || "Upload failed" });
  }
});

module.exports = router;
