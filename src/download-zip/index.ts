import { createWriteStream } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { H5_BIZ_URL, type H5BizKey } from "../h5-biz-url/index.ts";

export async function downloadZip(key: H5BizKey): Promise<string> {
  if (!Object.hasOwn(H5_BIZ_URL, key)) {
    throw new Error("未登记的 H5 业务");
  }

  // 1. 下载文件
  const response = await fetch(H5_BIZ_URL[key]);

  if (!response.ok || !response.body) {
    throw new Error(`下载失败：HTTP ${response.status}`);
  }

  const filePath = resolve("files", "zip-dir", `${key}.zip`);

  await mkdir(dirname(filePath), { recursive: true });

  try {
    // 4. 将网络数据流写入本地文件
    await pipeline(Readable.fromWeb(response.body), createWriteStream(filePath));
  } catch (error) {
    await rm(filePath, { force: true });
    throw error;
  }

  return filePath;
}
