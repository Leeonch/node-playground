import { downloadZip } from "./download-zip/index.ts";
import { extractZip } from "./extract-zip/index.ts";

const downloadUrl = "http://localhost:3000/dist.zip";
const filePath = await downloadZip(downloadUrl);
console.log("下载完成：", filePath);

const outputDir = await extractZip(filePath, "files/extract-dir");
console.log("解压完成：", outputDir);
