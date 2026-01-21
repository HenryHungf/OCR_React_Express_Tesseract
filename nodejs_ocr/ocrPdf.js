const fs = require("fs");
const path = require("path");
const Tesseract = require("tesseract.js");
const pdf = require("pdf-poppler");

module.exports = async function ocrPdf(filePath) {
  const outDir = path.join(__dirname, "storage/images");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  // 1. PDF → IMAGE
  await pdf.convert(filePath, {
    format: "png",
    out_dir: outDir,
    out_prefix: "page",
    page: null,
  });

  // 2. OCR từng ảnh
  const files = fs.readdirSync(outDir).filter((f) => f.endsWith(".png"));

  let fullText = "";

  for (const file of files) {
    const { data } = await Tesseract.recognize(
      path.join(outDir, file),
      "vie+eng"
    );
    fullText += data.text + "\n";
  }

  return fullText;
};
