const { Complaint, ComplaintUpdate, User } =
  require("../models");

const sendEmail =
  require("../services/emailService");

const VALID_STATUSES = ["PENDING", "IN_PROGRESS", "RESOLVED"];

const getComplaints =
  async (req, res) => {

    try {

      const { departmentId } =
        req.query;

      let whereCondition = {};

      // Department-scoped admins only see their own department;
      // superadmins (and an explicit ?departmentId= filter) see everything.
      if (req.user.role === "ADMIN") {
        whereCondition.departmentId = req.user.departmentId;
      } else if (departmentId) {
        whereCondition.departmentId = Number(departmentId);
      }

      const complaints =
        await Complaint.findAll({

          where: whereCondition,

          order: [
            ["created_at", "DESC"],
          ],

        });

      res.json(complaints);

    } catch (error) {

      console.error("Error fetching complaints:", error);

      res.status(500).json({
        message: error.message,
      });
    }
};

const updateComplaintStatus =
  async (req, res) => {

    try {

      const { id } = req.params;
      const { status } = req.body;

      if (!VALID_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Invalid status value." });
      }

      const complaint = await Complaint.findByPk(id);

      if (!complaint) {
        return res.status(404).json({
          message: "Complaint not found",
        });
      }

      // Admins may only update complaints in their own department.
      if (req.user.role === "ADMIN" && complaint.departmentId !== req.user.departmentId) {
        return res.status(403).json({ message: "Forbidden: not your department." });
      }

      const oldStatus = complaint.status;
      complaint.status = status;
      await complaint.save();

      if (oldStatus !== status) {
        await ComplaintUpdate.create({
          complaintId: complaint.complaintId,
          oldStatus,
          newStatus: status,
          updatedBy: req.user.userId,
        });
      }

      const user = await User.findByPk(complaint.userId);

      if (user?.email) {
        await sendEmail(
          user.email,
          "Complaint Status Updated",
          `Hello ${user.fullName},

Your complaint status has been updated.

Complaint Title:
${complaint.title}

New Status:
${complaint.status}

Thank you for using Civic Pulse.
`
        );
      }

      res.json({
        message: "Status updated successfully",
      });

    } catch (error) {

      console.error("Error updating complaint status:", error);

      res.status(500).json({
        message: error.message,
      });
    }
};

module.exports = {

  getComplaints,

  updateComplaintStatus,
};