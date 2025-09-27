const mongoose = require("mongoose");

const uploadSchema = new mongoose.Schema({
  url: { type: String, required: true },
  type: { type: String, enum: ["image", "pdf", "url"], required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true });

module.exports = mongoose.model("Upload", uploadSchema);
