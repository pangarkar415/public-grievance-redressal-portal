const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Department extends Model {
    static associate(models) {}
  }
  Department.init(
    {
      departmentId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "department_id" },
      departmentName: { type: DataTypes.STRING(100), allowNull: false, field: "department_name" },
      description: { type: DataTypes.STRING(200), allowNull: true },
      icon: { type: DataTypes.STRING(50), allowNull: true },
      colorClass: { type: DataTypes.STRING(30), allowNull: true, field: "color_class" },
    },
    {
      sequelize,
      modelName: "Department",
      tableName: "departments",
      underscored: true,
      timestamps: false,
    }
  );
  return Department;
};
