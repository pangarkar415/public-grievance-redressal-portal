const express = require("express");
const router = express.Router();
const { registerUser, loginUser, forgotPassword, resetPassword } = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const { User } = require("../models");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// GET /api/auth/me - Get current user
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 🔥 SEND ONLY REQUIRED FIELDS (IMPORTANT)
    res.json({
      user: {
        userId: user.userId,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        departmentId: user.departmentId   // 🔥 FIX HERE
      }
    });

  } catch (err) {
    console.error("Error in /me route:", err);
    res.status(500).json({ message: "Something went wrong" });
  }
});

module.exports = router;
