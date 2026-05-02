const express = require("express");
const router = express.Router();
const multer = require("multer");
const { uploadFile } = require("../controllers/uploadController");

const storage = multer.memoryStorage();
const upload = multer({ storage });



// route
router.post("/", upload.single("file"), uploadFile);

module.exports = router;