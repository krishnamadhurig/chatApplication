const { Message, User, Group } = require("../../models");

module.exports = (io, socket) => {

  socket.on("join_group", (groupId) => {
    socket.join(`group_${groupId}`);
    console.log(`User ${socket.userId} joined group_${groupId}`);
  });

  socket.on("send_group_message", async (data) => {
    try {
      const { groupId, message, mediaUrl, mediaType } = data;

      console.log("Incoming Group Message:", groupId);

      // CHECK IF GROUP EXISTS
      const group = await Group.findByPk(groupId);

      if (!group) {
        console.log("Group does not exist:", groupId);
        return;
      }

      if (!message && !mediaUrl) {
        console.log("Empty message + no media");
        return;
      }

      const newMsg = await Message.create({
        message: message || "",
        mediaUrl: mediaUrl || null,
        mediaType: mediaType || null,
        UserId: socket.userId,
        GroupId: groupId
      });

      const fullMsg = await Message.findByPk(newMsg.id, {
        include: {
          model: User,
          attributes: ["id", "name"]
        }
      });

      io.to(`group_${groupId}`).emit("new_group_message", fullMsg);

      console.log("Group message sent");

    } catch (err) {
      console.error("GROUP ERROR FULL:", err);
    }
  });

};