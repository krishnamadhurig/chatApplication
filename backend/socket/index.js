const { Server } = require("socket.io");
const socketMiddleware = require("./middleware");
const personalChatHandler = require("./handlers/personalChat");
const groupChatHandler = require("./handlers/groupChat");

module.exports = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "http://127.0.0.1:5500",
      methods: ["GET", "POST"]
    }
  });

  io.use(socketMiddleware);

  io.on("connection", (socket) => {
    console.log("CONNECTED:", socket.id, "UserId:", socket.userId);

    personalChatHandler(io, socket);
      groupChatHandler(io, socket);    // 


    socket.on("disconnect", () => {
      console.log("DISCONNECTED:", socket.id);
    });
  });

  return io;
};