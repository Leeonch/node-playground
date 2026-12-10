import { cp, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { downloadZip } from "./download-zip/index.ts";
import { extractZip } from "./extract-zip/index.ts";
import type { H5BizKey } from "./h5-biz-url/index.ts";
import { verifyH5Package } from "./verify-h5-package/index.ts";

const key: H5BizKey = "user-center";
const filePath = await downloadZip(key);
console.log("下载完成：", filePath);

const extractDir = resolve("files", "extract-dir", key);
await rm(extractDir, { recursive: true, force: true });
const outputDir = await extractZip(filePath, extractDir);
console.log("解压完成：", outputDir);

await verifyH5Package(outputDir);
const h5Dir = resolve("files", "h5-dir", key);
await cp(outputDir, h5Dir, { recursive: true });
console.log("H5 包校验通过，已复制到：", h5Dir);
