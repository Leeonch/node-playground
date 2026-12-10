import { resolve } from "node:path";
import { downloadZip } from "./download-zip/index.ts";
import { extractZip } from "./extract-zip/index.ts";
import type { H5BizKey } from "./h5-biz-url/index.ts";
import { verifyH5Package } from "./verify-h5-package/index.ts";

const key: H5BizKey = "user-center";
const filePath = await downloadZip(key);
console.log("下载完成：", filePath);

const outputDir = await extractZip(filePath, resolve("files", "extract-dir", key));
console.log("解压完成：", outputDir);

await verifyH5Package(outputDir);
console.log("H5 包校验通过：", outputDir);
