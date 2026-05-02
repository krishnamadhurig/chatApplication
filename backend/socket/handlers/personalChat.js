const Message = require("../../models/message");
const User = require("../../models/user");

module.exports = (io, socket) => {

  socket.on("join_room", (roomId) => {
    socket.join(roomId);
  });

  socket.on("send_message", async (data) => {
    try {
      const { roomId, message, receiverId, mediaUrl, mediaType } = data;

      const senderId = socket.userId;

      console.log("PERSONAL MESSAGE:");
      console.log("text:", message);
      console.log("media:", mediaUrl);

      // allow text OR file
      if (!message && !mediaUrl) {
        console.log("Empty message");
        return;
      }

      const newMessage = await Message.create({
        message: message || "",
        mediaUrl: mediaUrl || null,
        mediaType: mediaType || null,
        UserId: senderId,
        receiverId
      });

      const fullMessage = await Message.findByPk(newMessage.id, {
        include: {
          model: User,
          attributes: ["id", "name"]
        }
      });

      io.to(roomId).emit("new_message", fullMessage);

      console.log("Personal message sent");

    } catch (err) {
      console.error("SOCKET ERROR:", err);
    }
  });
};