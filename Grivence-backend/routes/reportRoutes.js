const express = require("express");

const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
  getReportStats,
  getMonthlyReports,
  getPriorityComplaints,
} = require("../controllers/reportController");

router.use(authMiddleware, adminMiddleware);

router.get("/stats", getReportStats);
router.get("/monthly", getMonthlyReports);
router.get("/priority", getPriorityComplaints);

module.exports = router;