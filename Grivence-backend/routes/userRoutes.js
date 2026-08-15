const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const { User } = require("../models");
const {
  getUsers,
} = require("../controllers/userController");

// GET /api/users — admin only (lists every user's name/email/role)
router.get("/", authMiddleware, adminMiddleware, getUsers);

// PUT /api/users/update-profile/:id
router.put("/update-profile/:id", authMiddleware, async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10);
    if (req.user.userId !== userId) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const updateData = {};
    if (req.body.fullName !== undefined) updateData.fullName = req.body.fullName;
    if (req.body.email !== undefined) updateData.email = req.body.email;

    const [count] = await User.update(updateData, { where: { userId } });
    if (count === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    const updatedUser = await User.findByPk(userId);
    res.status(200).json({ message: "Profile Updated", user: updatedUser.get({ plain: true }) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Update failed" });
  }
});

module.exports = router;
