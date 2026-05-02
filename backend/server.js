require("dotenv").config();

const express = require("express"); 
const cors = require("cors");
const http = require("http"); //need for socket.io

const sequelize = require("./config/db");//import db
const initSocket = require("./socket"); //socket connection

const authRoutes = require("./routes/authRoutes");
const chatRoutes = require("./routes/chatRoutes");
const userRoutes = require("./routes/userRoutes");
const groupRoutes = require("./routes/groupRoutes"); // 
const uploadRoutes = require("./routes/upload");

const aiRoutes = require("./routes/aiRoutes");
require("./utils/archiveJob");


const app = express();
const server = http.createServer(app);
//1

const io = initSocket(server);
app.set("io", io);

app.use(cors());
app.use(express.json());

app.use("/api", authRoutes);
app.use("/api", chatRoutes);
app.use("/api", userRoutes);
app.use("/api", groupRoutes); //
app.use("/api/upload", uploadRoutes);//2
app.use("/api/ai", aiRoutes);

const PORT = process.env.PORT || 3000;

sequelize.sync()
  .then(() => {
    console.log("Database connected");

    server.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("DB connection failed:", err);
  });