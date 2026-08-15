const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class ComplaintUpdate extends Model {
    static associate(models) {}
  }
  ComplaintUpdate.init(
    {
      updateId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "update_id" },
      complaintId: { type: DataTypes.INTEGER, allowNull: true, field: "complaint_id" },
      oldStatus: { type: DataTypes.STRING(50), allowNull: true, field: "old_status" },
      newStatus: { type: DataTypes.STRING(50), allowNull: true, field: "new_status" },
      updatedBy: { type: DataTypes.INTEGER, allowNull: true, field: "updated_by" },
    },
    {
      sequelize,
      modelName: "ComplaintUpdate",
      tableName: "complaint_updates",
      underscored: true,
      timestamps: true,
      createdAt: "updated_at",
      updatedAt: false,
    }
  );
  return ComplaintUpdate;
};
