const { Group, User,Message ,ArchivedMessage} = require("../models");

//  CREATE GROUP
exports.createGroup = async (req, res) => {
  const { name, userIds } = req.body;

  const group = await Group.create({ name });

  const users = await User.findAll({
    where: { id: userIds }
  });

  await group.addUsers(users);

  // add creator also
  await group.addUser(req.user.id);

  res.json(group);
};

//  GET GROUPS
exports.getGroups = async (req, res) => {
  try {
    //  SAFE CHECK
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: "User not found in request" });
    }

    const userId = req.user.id;

    const groups = await Group.findAll({
      include: [{
        model: User,
        where: { id: userId },
        attributes: []
      }]
    });

    res.json(groups);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching groups" });
  }
};
// ADD USERS
exports.addUsers = async (req, res) => {
  const { userIds } = req.body;

  const group = await Group.findByPk(req.params.groupId);

  const users = await User.findAll({
    where: { id: userIds }
  });

  await group.addUsers(users);

  res.json({ message: "Users added" });
};

// GET MEMBERS
exports.getMembers = async (req, res) => {
  const group = await Group.findByPk(req.params.groupId, {
    include: {
      model: User,
      attributes: ["id", "name"]
    }
  });

  res.json(group.Users);
};

//  REMOVE USER
exports.removeUser = async (req, res) => {
  const { groupId, userId } = req.params;

  const group = await Group.findByPk(groupId);
  const user = await User.findByPk(userId);

  //  Prevent self removal
  if (Number(userId) === req.user.id) {
    return res.status(400).json({
      message: "You cannot remove yourself from the group"
    });
  }

  await group.removeUser(user);

  res.json({ message: "User removed" });
};

exports.getGroupMessages = async (req, res) => {
  try {
    const groupId = req.params.groupId;
    const limit = parseInt(req.query.limit) || 50;

    const [recent, archived] = await Promise.all([
      Message.findAll({
        where: { GroupId: groupId },
        include: {
          model: User,
          attributes: ["id", "name"]
        },
        limit,
        order: [["createdAt", "DESC"]]
      }),

      ArchivedMessage.findAll({
        where: { GroupId: groupId },
        include: {
          model: User,
          attributes: ["id", "name"]
        },
        limit,
        order: [["createdAt", "DESC"]]
      })
    ]);

    const messages = [...recent, ...archived]
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    res.json(messages);

  } catch (err) {
    console.error("getGroupMessages error:", err);
    res.status(500).json({ error: err.message });
  }
};
//delete
exports.deleteGroup = async (req, res) => {
  try {
    const groupId = req.params.id;

    console.log("Delete request for group:", groupId);

    const group = await Group.findByPk(groupId);

    if (!group) {
      console.log("Group not found");
      return res.status(404).json({ message: "Group not found" });
    }

    //  delete messages first (important)
    await Message.destroy({ where: { GroupId: groupId } });

    //  remove users relation
    await group.setUsers([]);

    //  delete group
    await group.destroy();

    console.log(" Group deleted successfully");

    res.json({ message: "Group deleted" });

  } catch (err) {
    console.error(" deleteGroup error:", err);
    res.status(500).json({ error: err.message });
  }
};