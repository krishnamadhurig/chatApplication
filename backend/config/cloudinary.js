const cloudinary = require("cloudinary").v2;

// DEBUG ENV VALUES
console.log("CLOUDINARY ENV CHECK:");
console.log("CLOUD_NAME:", process.env.CLOUD_NAME || "MISSING");
console.log("API_KEY:", process.env.CLOUD_API_KEY || "MISSING");
console.log(
  "API_SECRET:",
  process.env.CLOUD_API_SECRET ? "EXISTS" : "MISSING"
);

//  STOP if env missing (prevents 403 confusion)
if (
  !process.env.CLOUD_NAME ||
  !process.env.CLOUD_API_KEY ||
  !process.env.CLOUD_API_SECRET
) {
  console.error("Cloudinary ENV not set properly");
}

// CONFIG
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET
});

console.log("Cloudinary configured");

module.exports = cloudinary;