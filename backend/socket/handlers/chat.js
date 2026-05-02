const Message = require("../../models/message");
const User = require("../../models/user");

module.exports = (io, socket) => {
  socket.on("sendMessage", async (data) => {
    try {
      const userId = socket.userId;

      const newMessage = await Message.create({
        message: data.message,
        userId: userId
      });

      const fullMessage = await Message.findOne({
        where: { id: newMessage.id },
        include: {
          model: User,
          attributes: ["id", "name"]
        }
      });

      io.emit("newMessage", fullMessage);

    } catch (err) {
      console.error("Socket error:", err);
    }
  });
};

