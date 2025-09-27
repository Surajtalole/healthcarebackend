const express = require("express");
const cloudinary = require("../config/cloudinary");
const upload = require("../middleware/multer");
const Upload = require("../models/Upload");

const router = express.Router();

router.post("/file", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ message: "No file uploaded" });

    const result = await cloudinary.uploader.upload_stream(
      { resource_type: "auto" }, // auto handles pdf/images
      async (error, uploadResult) => {
        if (error) return res.status(500).json({ message: error.message });

        const newUpload = await Upload.create({
          url: uploadResult.secure_url,
          type: file.mimetype.includes("pdf") ? "pdf" : "image",
          uploadedBy: req.user?._id || null, // if user auth later
        });

        res.json(newUpload);
      }
    );

    file.stream.pipe(result);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/url", async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) return res.status(400).json({ message: "URL required" });

    const result = await cloudinary.uploader.upload(url, { resource_type: "auto" });

    const newUpload = await Upload.create({
      url: result.secure_url,
      type: result.resource_type === "image" ? "image" : "pdf",
    });

    res.json(newUpload);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/", async (req, res) => {
  try {
    const uploads = await Upload.find().sort({ createdAt: -1 });
    res.json(uploads);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
