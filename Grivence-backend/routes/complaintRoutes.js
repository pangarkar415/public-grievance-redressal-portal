const express = require("express");

const router = express.Router();

const authMiddleware =
  require("../middleware/authMiddleware");
const adminMiddleware =
  require("../middleware/adminMiddleware");

const {
  getComplaints,
  updateComplaintStatus,
} = require("../controllers/complaintController");

// Admin only — this updates ANY complaint's status.
router.put(
  "/:id/status",
  authMiddleware,
  adminMiddleware,
  updateComplaintStatus
);

router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  getComplaints
);


module.exports = router;