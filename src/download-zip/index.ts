import { createWriteStream } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

export async function downloadZip(url: string): Promise<string> {
  // 1. 下载文件
  const response = await fetch(url);

  if (!response.ok || !response.body) {
    throw new Error(`下载失败：HTTP ${response.status}`);
  }

  const filePath = resolve("files", "zip-dir", "hybrid-h5.zip");

  await mkdir(dirname(filePath), { recursive: true });

  try {
    // 4. 将网络数据流写入本地文件
    await pipeline(
      Readable.fromWeb(response.body),
      createWriteStream(filePath),
    );
  } catch (error) {
    await rm(filePath, { force: true });
    throw error;
  }

  return filePath;
}
