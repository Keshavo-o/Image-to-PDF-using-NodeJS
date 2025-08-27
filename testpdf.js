const { convert, sizes } = require("image-to-pdf");
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

async function convertToJpeg(files_obj) {
  const convertedPaths = [];

  // ensure output directory exists
  const outDir = path.join(__dirname, "convertedImages");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir);

  for (const file of files_obj) {
    const outputPath = path.join(outDir, `${file.filename}.jpeg`);
    await sharp(file.path).jpeg({ quality: 90 }).toFile(outputPath);
    convertedPaths.push(outputPath);
    // console.log(`Converted: ${outputPath}`);
  }

  return convertedPaths;
}

function merge(unique_id, convertedPaths) {
  return new Promise((resolve, reject) => {
    const outputDir = path.join(__dirname, "mergedFiles");
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir);

    const outputFilePath = path.join(outputDir, `output-${unique_id}.pdf`);
    const writeStream = fs.createWriteStream(outputFilePath);

    convert(convertedPaths, sizes.A4).pipe(writeStream);

    writeStream.on("finish", () => resolve(outputFilePath));
    writeStream.on("error", reject);
  });
}

module.exports = { merge, convertToJpeg };
