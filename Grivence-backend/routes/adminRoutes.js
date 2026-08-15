const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const {
  getAllComplaints,
  updateComplaintStatus,
  getAdminStats,
  deleteComplaintAdmin,
} = require("../controllers/postController");
const { sequelize, User } = require("../models");

// All admin routes require both auth and admin role
router.use(authMiddleware, adminMiddleware);

// Get all complaints (admin only)
router.get("/complaints", getAllComplaints);

// Update complaint status (admin can update any complaint)
router.put("/complaints/:id/status", updateComplaintStatus);

// Delete complaint (admin only, when RESOLVED)
router.delete("/complaints/:id", deleteComplaintAdmin);

// Get admin dashboard stats
router.get("/stats", getAdminStats);

// Get all users (admin only)
router.get("/users", async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ["userId", "fullName", "email", "role"],
      order: [[sequelize.col("created_at"), "DESC"]],
    });
    res.json(users.map((u) => u.get({ plain: true })));
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ message: "Error fetching users" });
  }
});

// Promote/demote a user's role. Superadmin only — registration can no
// longer set role, so this is the only way to create Admins/Superadmins.
const VALID_ROLES = ["CITIZEN", "ADMIN", "SUPERADMIN"];
router.put("/users/:id/role", async (req, res) => {
  try {
    if (req.user.role !== "SUPERADMIN") {
      return res.status(403).json({ message: "Forbidden: superadmin only" });
    }
    const { role, departmentId } = req.body;
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }
    const userId = parseInt(req.params.id, 10);
    const [count] = await User.update(
      { role, departmentId: role === "ADMIN" ? departmentId ?? null : null },
      { where: { userId } }
    );
    if (count === 0) {
      return res.status(404).json({ message: "User not found" });
    }
    const updated = await User.findByPk(userId);
    res.json({ message: "Role updated", user: updated.get({ plain: true }) });
  } catch (err) {
    console.error("Error updating user role:", err);
    res.status(500).json({ message: "Error updating role" });
  }
});

module.exports = router;
