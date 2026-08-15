const { Model } = require("sequelize");

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {}
  }

  User.init(
    {
      userId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: "user_id"
      },

      fullName: {
        type: DataTypes.STRING(100),
        allowNull: false,
        field: "full_name"
      },

      email: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true
      },

      password: {
        type: DataTypes.STRING(255),
        allowNull: false
      },

      role: {
  type: DataTypes.ENUM("CITIZEN", "ADMIN", "SUPERADMIN"),
  allowNull: false,
  defaultValue: "CITIZEN",
},
      // 🔥 ADD THIS BLOCK (VERY IMPORTANT)
      departmentId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: "department_id"
      },

      resetPasswordToken: {
        type: DataTypes.STRING(255),
        allowNull: true,
        field: "reset_password_token"
      },

      resetPasswordExpires: {
        type: DataTypes.DATE,
        allowNull: true,
        field: "reset_password_expires"
      }

    },
    {
      sequelize,
      modelName: "User",
      tableName: "users",
      underscored: true,
      timestamps: true,
      createdAt: "created_at",
      updatedAt: false,
      defaultScope: { attributes: { exclude: ["password", "resetPasswordToken", "resetPasswordExpires"] } },
      scopes: {
        withPassword: { attributes: {} },
        withResetToken: { attributes: { exclude: ["password"] } },
      },
    }
  );

  return User;
};