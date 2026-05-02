const ArchivedMessage = require("./archivedMessage");
const User = require("./user");
const Group = require("./group");
const Message = require("./message");

// USERS ↔ GROUPS
User.belongsToMany(Group, { through: "UserGroups" });
Group.belongsToMany(User, { through: "UserGroups" });

// USER → MESSAGE
User.hasMany(Message);
Message.belongsTo(User);

// GROUP → MESSAGE
Group.hasMany(Message);
Message.belongsTo(Group); // creates GroupId

//
ArchivedMessage.belongsTo(User, { foreignKey: "userId" });
ArchivedMessage.belongsTo(Group, { foreignKey: "groupId" });

User.hasMany(ArchivedMessage, { foreignKey: "userId" });
Group.hasMany(ArchivedMessage, { foreignKey: "groupId" });

module.exports = {
  User,
  Group,
  Message,
  ArchivedMessage
};