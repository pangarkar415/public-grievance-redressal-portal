const { Sequelize } = require("sequelize");
const config = require("../config/database.js");

const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  {
    host: config.host,
    port: config.port,
    dialect: config.dialect,
    pool: config.pool,
    define: config.define,
  }
);

const User = require("./User")(sequelize, Sequelize.DataTypes);
const Department = require("./Department")(sequelize, Sequelize.DataTypes);
const Location = require("./Location")(sequelize, Sequelize.DataTypes);
const Complaint = require("./Complaint")(sequelize, Sequelize.DataTypes);
const ComplaintUpdate = require("./ComplaintUpdate")(sequelize, Sequelize.DataTypes);

// Associations
User.hasMany(Complaint, { foreignKey: "user_id" });
Complaint.belongsTo(User, { foreignKey: "user_id" });

Department.hasMany(Complaint, { foreignKey: "department_id" });
Complaint.belongsTo(Department, { foreignKey: "department_id" });

Location.hasMany(Complaint, { foreignKey: "location_id" });
Complaint.belongsTo(Location, { foreignKey: "location_id" });

Complaint.hasMany(ComplaintUpdate, { foreignKey: "complaint_id" });
ComplaintUpdate.belongsTo(Complaint, { foreignKey: "complaint_id" });
User.hasMany(ComplaintUpdate, { foreignKey: "updated_by" });
ComplaintUpdate.belongsTo(User, { foreignKey: "updated_by" });

module.exports = { sequelize, User, Department, Location, Complaint, ComplaintUpdate };
