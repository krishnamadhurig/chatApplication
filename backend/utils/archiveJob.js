const cron = require("node-cron");
const { Op } = require("sequelize");
const { Message, ArchivedMessage } = require("../models");

cron.schedule("0 2 * * *", async () => {
  console.log("Running archive job...");

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 30); // 30 days old

  const oldMessages = await Message.findAll({
    where: {
      createdAt: {
        [Op.lt]: cutoff,
      },
    },
  });

  if (!oldMessages.length) {
    console.log("No messages to archive");
    return;
  }

  const data = oldMessages.map(msg => {
    const m = msg.toJSON();
    delete m.id; // avoid conflict
    return m;
  });

  await ArchivedMessage.bulkCreate(data);

  await Message.destroy({
    where: {
      createdAt: {
        [Op.lt]: cutoff,
      },
    },
  });

  console.log("Archive completed");
});