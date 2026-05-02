const User = require("../models/user");

// 🔹 GET USER BY EMAIL
exports.getUserByEmail = async (req, res) => {
  try {
    const email = req.params.email;

    console.log("Finding user:", email);

    const user = await User.findOne({
      where: { email },
      attributes: ["id", "name", "email"]
    });

    if (!user) {
      console.log("User not found");
      return res.status(404).json({ error: "User not found" });
    }

    console.log("Found user:", user.email);

    res.json(user);

  } catch (err) {
    console.error("Error in getUserByEmail:", err);
    res.status(500).json({ error: err.message });
  }
};

// 🔹 GET ALL USERS
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ["id", "name", "email"]
    });

    res.json(users);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};