const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Complaint extends Model {
    static associate(models) {}
  }
  Complaint.init(
    {
      complaintId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "complaint_id" },
      title: { type: DataTypes.STRING(200), allowNull: false },
      description: { type: DataTypes.TEXT, allowNull: false },
      status: {
        type: DataTypes.ENUM("PENDING", "IN_PROGRESS", "RESOLVED"),
        allowNull: false,
        defaultValue: "PENDING",
      },
      userId: { type: DataTypes.INTEGER, allowNull: true, field: "user_id" },
      departmentId: { type: DataTypes.INTEGER, allowNull: true, field: "department_id" },
      locationId: { type: DataTypes.INTEGER, allowNull: true, field: "location_id" },
      attachmentUrl: { type: DataTypes.STRING(255), allowNull: true, field: "attachment_url" },
    },
    {
      sequelize,
      modelName: "Complaint",
      tableName: "complaints",
      underscored: true,
      timestamps: true,
      createdAt: "created_at",
      updatedAt: false,
    }
  );
  return Complaint;
};
