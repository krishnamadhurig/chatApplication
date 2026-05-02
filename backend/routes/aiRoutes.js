const express = require("express");
const router = express.Router();

const aiController = require("../controllers/aiController");

//  routes
router.post("/predict", aiController.predictText);
router.post("/smart-replies", aiController.smartReplies);

module.exports = router;