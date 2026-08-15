const db = require("../models");
const { Sequelize } = require("sequelize");

const Complaint = db.Complaint;

const getReportStats = async (req, res) => {

  try {

    const { departmentId } = req.query;

    const whereCondition = {};

    if (departmentId) {
      whereCondition.departmentId = Number(departmentId);
    }

    const total = await Complaint.count({
      where: whereCondition,
    });

    const pending = await Complaint.count({
      where: {
        ...whereCondition,
        status: "PENDING",
      },
    });

    const inProgress = await Complaint.count({
      where: {
        ...whereCondition,
        status: "IN_PROGRESS",
      },
    });

    const resolved = await Complaint.count({
      where: {
        ...whereCondition,
        status: "RESOLVED",
      },
    });

    res.json({
      total,
      pending,
      inProgress,
      resolved,
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
};
const getMonthlyReports = async (req, res) => {

  try {

    const { departmentId } = req.query;

    let query = `
      SELECT 
        MONTHNAME(created_at) AS month,
        COUNT(*) AS count
      FROM complaints
    `;

    const replacements = {};

    if (departmentId) {

      query += `
        WHERE department_id = :departmentId
      `;

      replacements.departmentId = Number(departmentId);
    }

    query += `
      GROUP BY MONTH(created_at), MONTHNAME(created_at)
      ORDER BY MONTH(created_at)
    `;

    const reports = await db.sequelize.query(query, {

      replacements,

      type: Sequelize.QueryTypes.SELECT,

    });

    res.json(reports);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
};
const getPriorityComplaints = async (req, res) => {

  try {

    const { departmentId } = req.query;

    let query = `
      SELECT
        complaint_id,
        title,
        status,
        created_at,

        DATEDIFF(
          NOW(),
          created_at
        ) AS daysPending

      FROM complaints

      WHERE status != 'RESOLVED'
    `;

    const replacements = {};

    if (departmentId) {

      query += `
        AND department_id = :departmentId
      `;

      replacements.departmentId = Number(departmentId);
    }

    query += `
      AND DATEDIFF(
        NOW(),
        created_at
      ) >= 7

      ORDER BY daysPending DESC
    `;

    const complaints = await db.sequelize.query(query, {

      replacements,

      type: Sequelize.QueryTypes.SELECT,

    });

    res.json(complaints);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getReportStats,
  getMonthlyReports,
  getPriorityComplaints,
};