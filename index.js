const express = require("express");
const app = express();
const path = require("path");
const multer = require("multer");
const upload = multer({ dest: "uploads/" });
const { v4: uuidv4 } = require("uuid");
const { merge, convertToJpeg } = require("./testpdf");

app.use((req, res, next) => {
  if (req.method === "GET" && req.path !== "/") {
    return res.redirect("/");
  }
  next();
});

app.get("/", async (req, res) => {
  res.sendFile(path.resolve(__dirname, "templates", "index.html"));
});

app.post("/upload", upload.array("pdfs"), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).send("No Images Uploaded");
    }

    const uniqueId = uuidv4();

    // 1. Convert all uploads to JPEG
    const convertedPaths = await convertToJpeg(req.files);

    // 2. Merge into one PDF
    const finalPath = await merge(uniqueId, convertedPaths);

    // 3. Send merged PDF
    res.sendFile(finalPath);
  } catch (err) {
    console.error(err);
    res.status(500).send("Something went wrong!");
  }
});

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
