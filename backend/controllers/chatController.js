const { Op } = require("sequelize");
const { Message, ArchivedMessage, User } = require("../models");

exports.getMessages = async (req, res) => {
  try {
    const userId = req.user.id;
    const receiverId = req.params.receiverId;

    const limit = parseInt(req.query.limit) || 50;

    //  fetch from both tables
    const [recent, archived] = await Promise.all([
      Message.findAll({
        where: {
          [Op.or]: [
            { UserId: userId, receiverId },
            { UserId: receiverId, receiverId: userId }
          ]
        },
        include: {
          model: User,
          attributes: ["id", "name"]
        },
        limit,
        order: [["createdAt", "DESC"]]
      }),

      ArchivedMessage.findAll({
        where: {
          [Op.or]: [
            { UserId: userId, receiverId },
            { UserId: receiverId, receiverId: userId }
          ]
        },
        include: {
          model: User,
          attributes: ["id", "name"]
        },
        limit,
        order: [["createdAt", "DESC"]]
      })
    ]);

    //  merge + sort
    const messages = [...recent, ...archived]
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    res.json(messages);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};