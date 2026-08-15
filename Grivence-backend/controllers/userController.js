const db = require("../models");

const User = db.User;

const getUsers = async (req, res) => {

  try {

    const { role, departmentId } = req.query;

    const whereCondition = {};

    if (role) {
      whereCondition.role = role;
    }

    if (departmentId) {
      whereCondition.departmentId =
        Number(departmentId);
    }

    const users = await User.findAll({

      where: whereCondition,

      attributes: [
        "userId",
        "fullName",
        "email",
        "role",
        "departmentId",
        "created_at",
      ],

      order: [["userId", "DESC"]],

    });

    res.json(users);

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  getUsers,
};