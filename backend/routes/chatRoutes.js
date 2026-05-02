const express = require("express");
const router = express.Router();

const { getMessages } = require("../controllers/chatController");
const auth = require("../middleware/auth");

router.get("/messages/:receiverId", auth, getMessages);


module.exports = router;