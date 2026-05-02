const express = require("express");
const router = express.Router();

const { getUserByEmail, getAllUsers } = require("../controllers/userController");
const auth = require("../middleware/auth");

router.get("/user/:email", auth, getUserByEmail);
router.get("/users", auth, getAllUsers);

module.exports = router;