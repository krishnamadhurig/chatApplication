const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/groupController");
const auth = require("../middleware/auth");

router.post("/group", auth, ctrl.createGroup);
router.get("/groups", auth, ctrl.getGroups);
router.delete("/group/:id", auth, ctrl.deleteGroup);

router.post("/group/:groupId/add-users", auth, ctrl.addUsers);
router.get("/group/:groupId/members", auth, ctrl.getMembers);
router.delete("/group/:groupId/remove-user/:userId", auth, ctrl.removeUser);
router.get("/group-messages/:groupId", auth, ctrl.getGroupMessages);

module.exports = router;