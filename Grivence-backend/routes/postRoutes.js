const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  createPost,
  getMyPosts,
  updatePost,
  deletePost,
  explorePosts,
  getDepartments,
  getLocations,
} = require("../controllers/postController");

// Departments and locations (public or optional auth)
router.get("/departments", getDepartments);
router.get("/locations", getLocations);

// Post CRUD routes
router.post("/create", authMiddleware, createPost);
router.get("/my-posts", authMiddleware, getMyPosts);
router.put("/update/:id", authMiddleware, updatePost);
router.delete("/delete/:id", authMiddleware, deletePost);

router.get("/explore", authMiddleware, explorePosts);

module.exports = router;
