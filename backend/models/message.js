const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Message = sequelize.define("Message", {
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  receiverId: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  mediaUrl: {
  type: DataTypes.STRING
},
mediaType: {
  type: DataTypes.STRING
},

});

module.exports = Message;