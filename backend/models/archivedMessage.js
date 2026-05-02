const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const ArchivedMessage = sequelize.define("ArchivedMessage", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },

  message: {
    type: DataTypes.TEXT,
    allowNull: false,
  },

  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },

  receiverId: {   // 🔥 ADD THIS (missing before)
    type: DataTypes.INTEGER,
    allowNull: true,
  },

  groupId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },

  mediaUrl: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  messageType: {
    type: DataTypes.ENUM("text", "image", "video", "file"),
    defaultValue: "text",
  },

}, {
  tableName: "ArchivedMessages",
  timestamps: true,
});

module.exports = ArchivedMessage;