const express = require("express");
const cors = require("cors");
const fileUpload = require("express-fileupload");
const fs = require("fs");
const path = require("path");
const { createWorker } = require("tesseract.js");

const app = express();
app.use(cors());
app.use(fileUpload());
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

const storageDir = path.join(__dirname, "storage");
if (!fs.existsSync(storageDir)) {
  fs.mkdirSync(storageDir);
}
const multer = require("multer");
const ocrPdf = require("./ocrPdf");

const upload = multer({ dest: "storage/pdf" });

app.post("/capture", async (req, res) => {
  try {
    const imgBase64 = req.body.img;
    if (!imgBase64) {
      return res.status(400).send("No image data");
    }

    // XÓA HEADER BASE64
    const base64Data = imgBase64.replace(/^data:image\/\w+;base64,/, "");

    // TÊN FILE
    const filename = `capture_${Date.now()}.jpg`;
    const filePath = path.join(storageDir, filename);

    // LƯU FILE
    fs.writeFileSync(filePath, base64Data, "base64");

    // OCR
    const {
      data: { text },
    } = await worker.recognize(filePath);

    res.json({
      image: `http://localhost:5000/img/${filename}`,
      text,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send(err.toString());
  }
});

app.use("/img", express.static(storageDir));

// =======================
// INIT TESSERACT WORKER
// =======================
const worker = createWorker({
  langPath: path.join(__dirname, "tessdata"),
  logger: (m) => console.log(m),
});

(async () => {
  await worker.load();
  await worker.loadLanguage("eng+vie");
  await worker.initialize("eng+vie");
  console.log("🔥 Tesseract worker ready (ENG + VIE)");
})();

// =======================
// UPLOAD OCR
// =======================
app.post("/upload", async (req, res) => {
  try {
    if (!req.files || !req.files.file) {
      return res.status(400).send("No file uploaded");
    }

    const file = req.files.file;
    const filename = `upload_${Date.now()}${path.extname(file.name)}`;
    const savePath = path.join(storageDir, filename);

    await file.mv(savePath);

    const {
      data: { text },
    } = await worker.recognize(savePath);

    res.send({
      image: `http://localhost:5000/img/${filename}`,
      text: text,
    });
  } catch (err) {
    console.log(err);
    res.status(500).send(err.toString());
  }
});

app.listen(5000, () => {
  console.log("🚀 Server OCR running at port 5000");
});
