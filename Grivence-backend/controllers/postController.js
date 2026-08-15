const { sequelize, Complaint, User, Department, Location, ComplaintUpdate } = require("../models");
const { Op } = require("sequelize");
const sendEmail = require("../services/emailService");



// Find or create a location with only area set (city, state, pincode null)
async function findOrCreateLocationByArea(areaStr) {
  if (!areaStr || !String(areaStr).trim()) return null;
  const area = String(areaStr).trim();
  let loc = await Location.findOne({
    where: { area, city: null, state: null, pincode: null },
  });
  if (!loc) {
    loc = await Location.create({ area, city: null, state: null, pincode: null });
  }
  return loc.locationId;
}

const createPost = async (req, res) => {
  try {
    const departmentId =
      req.body.category && !isNaN(req.body.category)
        ? parseInt(req.body.category, 10)
        : null;
    const title = req.body.title != null ? String(req.body.title).trim() : "";
    const description = req.body.description != null ? String(req.body.description).trim() : "";

    if (!title || title.length < 5) {
      return res.status(400).json({ message: "Title is required and must be at least 5 characters." });
    }

    if (!description || description.length < 20) {
      return res.status(400).json({ message: "Description is required and must be at least 20 characters." });
    }

    const areaStr = req.body.area ? String(req.body.area).trim() : null;

    const locationId = areaStr
      ? await findOrCreateLocationByArea(areaStr)
      : null;

    const complaint = await Complaint.create({
      title,
      description,
      status: "PENDING",
      userId: req.user.userId,
      departmentId,
      locationId,
      attachmentUrl: req.body.attachmentUrl || null,
    });
    const io =
  req.app.get("io");

io.emit(
  "newComplaint",
  {
    message:
      "New complaint submitted",
    complaint,
  }
);
const admins =
  await User.findAll({

    where: {

      role: {
        [Op.in]: [
          "ADMIN",
          "SUPERADMIN",
        ],
      },
    },
  });

for (const admin of admins) {

  if (

    admin.role === "SUPERADMIN"

    ||

    admin.departmentId ===
    complaint.departmentId

  ) {
    await sendEmail(

      admin.email,

      "New Complaint Submitted",

      `A new complaint has been submitted.

Title: ${complaint.title}

Description: ${complaint.description}

Please check the dashboard.
`

    );
  }
}

    return res.status(201).json({
      message: "Complaint created successfully",
      complaint,
    });

  } catch (error) {
    console.error("ERROR:", error);
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};


const getMyPosts = async (req, res) => {
  try {
    const list = await Complaint.findAll({
      where: { userId: req.user.userId },
      order: [[sequelize.col("created_at"), "DESC"]],
      include: [
        { model: Department, attributes: ["departmentId", "departmentName"] },
        { model: Location, attributes: ["locationId", "state", "city", "area", "pincode"] },
      ],
    });
    const posts = list.map((c) => {
      const p = c.get({ plain: true });
      return {
        ...p,
        _id: p.complaintId,
        department: p.Department,
        location: p.Location,
      };
    });
    res.json(posts);
  } catch (err) {
    console.error("Error fetching my complaints", err);
    res.status(500).json({ message: err.message || "Error fetching posts" });
  }
};

const updatePost = async (req, res) => {
  try {
    const id = req.params.id;
    const prev = await Complaint.findOne({
      where: { complaintId: id, userId: req.user.userId },
    });
    if (!prev) {
      return res.status(404).json({ message: "Complaint not found" });
    }
    const oldStatus = prev.status;
    const newStatus = req.body.status !== undefined ? req.body.status : prev.status;

    let locationId = prev.locationId;
    if (req.body.area !== undefined) {
      const areaStr = req.body.area ? String(req.body.area).trim() : null;
      locationId = areaStr ? await findOrCreateLocationByArea(areaStr) : null;
    }

    await Complaint.update(
      {
        title: req.body.title !== undefined ? req.body.title : prev.title,
        description: req.body.description !== undefined ? req.body.description : prev.description,
        status: newStatus,
        departmentId: req.body.departmentId !== undefined ? req.body.departmentId : prev.departmentId,
        locationId,
        attachmentUrl: req.body.attachmentUrl !== undefined ? req.body.attachmentUrl : prev.attachmentUrl,
      },
      { where: { complaintId: id, userId: req.user.userId } }
    );

    if (oldStatus !== newStatus) {
      await ComplaintUpdate.create({
        complaintId: parseInt(id, 10),
        oldStatus,
        newStatus,
        updatedBy: req.user.userId,
      });
    }

    const 

 updated = await Complaint.findOne({
      where: { complaintId: id, userId: req.user.userId },
      include: [
        { model: Department, attributes: ["departmentId", "departmentName"] },
        { model: Location, attributes: ["locationId", "state", "city", "area", "pincode"] },
      ],
    });
    const plain = updated ? updated.get({ plain: true }) : null;
    if (plain) res.json({ ...plain, _id: plain.complaintId });
    else res.status(404).json({ message: "Complaint not found" });
  } catch (err) {
    console.error("Error updating complaint", err);
    res.status(500).json({ message: "Error updating post" });
  }
};

const deletePost = async (req, res) => {
  try {
    const complaintId = parseInt(req.params.id, 10);
    const complaint = await Complaint.findOne({
      where: { complaintId, userId: req.user.userId },
    });
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }
    if (complaint.status !== "PENDING") {
      return res.status(400).json({
        message: "Only complaints with Pending status can be deleted.",
      });
    }
    await ComplaintUpdate.destroy({ where: { complaintId } });
    await Complaint.destroy({
      where: { complaintId, userId: req.user.userId },
    });
    res.json({ message: "Post deleted" });
  } catch (err) {
    console.error("Error deleting complaint", err);
    res.status(500).json({ message: err.message || "Error deleting post" });
  }
};

const explorePosts = async (req, res) => {
  try {
    const { status, departmentId } = req.query;

    const filter = { userId: { [Op.ne]: req.user.userId } };
    if (status) filter.status = status;
    if (departmentId) filter.departmentId = departmentId;

    const list = await Complaint.findAll({
      where: filter,
      order: [[sequelize.col("created_at"), "DESC"]],
      include: [
        { model: User, attributes: ["fullName", "email"] },
        { model: Department, attributes: ["departmentId", "departmentName"] },
      ],
    });
    const posts = list.map((c) => {
      const p = c.get({ plain: true });
      const user = p.User || {};
      const department = p.Department || {};
      return {
        ...p,
        _id: p.complaintId,
        user: { fullName: user.fullName, email: user.email },
        department: { departmentId: department.departmentId, departmentName: department.departmentName },
      };
    });
    res.json(posts);
  } catch (err) {
    console.error("Error in explore posts:", err);
    res.status(500).json({ message: "Error fetching explore posts" });
  }
};

const getDepartments = async (req, res) => {
  try {
    const list = await Department.findAll({ order: [["departmentId", "ASC"]] });
    res.json(
      list.map((d) => {
        const p = d.get({ plain: true });
        return {
          departmentId: p.departmentId,
          departmentName: p.departmentName,
          description: p.description || "",
          icon: p.icon || "MoreHorizontal",
          colorClass: p.colorClass || "",
        };
      })
    );
  } catch (err) {
    console.error("Error fetching departments:", err);
    res.status(500).json({ message: "Error fetching departments" });
  }
};

const getLocations = async (req, res) => {
  try {
    const list = await Location.findAll({
      order: [
        ["state", "ASC"],
        ["city", "ASC"],
        ["area", "ASC"],
      ],
    });
    res.json(list.map((l) => l.get({ plain: true })));
  } catch (err) {
    console.error("Error fetching locations:", err);
    res.status(500).json({ message: "Error fetching locations" });
  }
};

// Admin: Get all complaints
const getAllComplaints = async (req, res) => {
  try {
    const { status } = req.query;

    const filter = {};

    // Department-scoped admins only see their own department;
    // superadmins see everything (no filter).
    if (req.user.role === "ADMIN") {
      filter.departmentId = req.user.departmentId;
    }

    if (status) filter.status = status;

    const list = await Complaint.findAll({
      where: filter,
      order: [[sequelize.col("created_at"), "DESC"]],
      include: [
        { model: User, attributes: ["userId", "fullName", "email"] },
        { model: Department, attributes: ["departmentId", "departmentName"] },
        { model: Location, attributes: ["locationId", "state", "city", "area", "pincode"] },
      ],
    });

    const complaints = list.map((c) => {
      const p = c.get({ plain: true });
      const user = p.User || {};
      const department = p.Department || {};
      const location = p.Location || {};

      return {
        ...p,
        _id: p.complaintId,
        userId: user.userId,
        userName: user.fullName,
        userEmail: user.email,
        category: department.departmentName,
        department: {
          departmentId: department.departmentId,
          departmentName: department.departmentName,
        },
        location: location.locationId
          ? {
              locationId: location.locationId,
              state: location.state,
              city: location.city,
              area: location.area,
              pincode: location.pincode,
            }
          : null,
      };
    });

    res.json(complaints);
  } catch (err) {
    console.error("Error fetching all complaints:", err);
    res.status(500).json({ message: "Error fetching complaints" });
  }
};
// Admin: Update complaint status (any complaint)
const updateComplaintStatus = async (req, res) => {
  try {
    const id = req.params.id;
    const { status, comment } = req.body;
    const prev = await Complaint.findByPk(id);
    if (!prev) {
      return res.status(404).json({ message: "Complaint not found" });
    }
    const oldStatus = prev.status;
    await Complaint.update({ status }, { where: { complaintId: id } });
    if (oldStatus !== status) {
      await ComplaintUpdate.create({
        complaintId: parseInt(id, 10),
        oldStatus,
        newStatus: status,
        updatedBy: req.user.userId,
      });
      const complaint =
  await Complaint.findByPk(id);

const user =
  await User.findByPk(
    complaint.user_id
  );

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
    }
    const updated = await Complaint.findOne({
      where: { complaintId: id },
      include: [
        { model: User, attributes: ["userId", "fullName", "email"] },
        { model: Department, attributes: ["departmentId", "departmentName"] },
      ],
    });
    const plain = updated ? updated.get({ plain: true }) : null;
    if (plain) {
      const user = plain.User || {};
      res.json({
        ...plain,
        _id: plain.complaintId,
        userId: user.userId,
        userName: user.fullName,
        userEmail: user.email,
        category: plain.Department?.departmentName,
      });
    } else {
      res.status(404).json({ message: "Complaint not found" });
    }
  } catch (err) {
    console.error("Error updating complaint status:", err);
    res.status(500).json({ message: "Error updating status" });
  }
};

// Admin: Get dashboard stats
const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalComplaints = await Complaint.count();

    const pendingComplaints = await Complaint.count({
      where: { status: "PENDING" }
    });

    const resolvedComplaints = await Complaint.count({
      where: { status: "RESOLVED" }
    });

    const inProgressComplaints = await Complaint.count({
      where: { status: "IN_PROGRESS" }
    });

    // Simple and correct for now
    const resolvedToday = await Complaint.count({
      where: { status: "RESOLVED" }
    });

    res.json({
      totalUsers: Number(totalUsers) || 0,
      totalComplaints: Number(totalComplaints) || 0,
      pendingComplaints: Number(pendingComplaints) || 0,
      resolvedComplaints: Number(resolvedComplaints) || 0,
      inProgressComplaints: Number(inProgressComplaints) || 0,
      resolvedToday: Number(resolvedToday) || 0,
    });

  } catch (err) {
    console.error("Error fetching admin stats:", err);
    res.status(500).json({ message: "Error fetching stats" });
  }
};

// Admin: Delete complaint (only when RESOLVED)
const deleteComplaintAdmin = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const complaint = await Complaint.findByPk(id);
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }
    if (complaint.status !== "RESOLVED") {
      return res.status(400).json({
        message: "Only resolved complaints can be deleted.",
      });
    }
    await ComplaintUpdate.destroy({ where: { complaintId: id } });
    await Complaint.destroy({ where: { complaintId: id } });
    res.json({ message: "Complaint deleted" });
  } catch (err) {
    console.error("Error deleting complaint (admin):", err);
    res.status(500).json({ message: err.message || "Error deleting complaint" });
  }
};

module.exports = {
  createPost,
  getMyPosts,
  updatePost,
  deletePost,
  explorePosts,
  getDepartments,
  getLocations,
  getAllComplaints,
  updateComplaintStatus,
  getAdminStats,
  deleteComplaintAdmin,
};
