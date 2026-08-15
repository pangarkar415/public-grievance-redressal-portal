const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class Location extends Model {
    static associate(models) {}
  }
  Location.init(
    {
      locationId: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true, field: "location_id" },
      state: { type: DataTypes.STRING(100), allowNull: true },
      city: { type: DataTypes.STRING(100), allowNull: true },
      area: { type: DataTypes.STRING(150), allowNull: true },
      pincode: { type: DataTypes.STRING(10), allowNull: true },
    },
    {
      sequelize,
      modelName: "Location",
      tableName: "locations",
      underscored: true,
      timestamps: false,
    }
  );
  return Location;
};
