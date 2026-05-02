const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");

exports.uploadFile = async (req, res) => {
  try {
    console.log("File received:", req.file.originalname);

    cloudinary.uploader.upload_stream(
      { resource_type: "auto" },
      (error, result) => {

        if (error) {
          console.error(" Cloudinary error:", error);
          return res.status(500).json({ error });
        }

        console.log(" Uploaded to Cloudinary:");
        console.log("URL:", result.secure_url);
        console.log("Type:", result.resource_type);

        return res.json({
          url: result.secure_url,
          type: result.resource_type
        });
      }
    ).end(req.file.buffer);

  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: err.message });
  }
};