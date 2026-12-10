import { stat } from "node:fs/promises";
import { resolve } from "node:path";

export async function verifyH5Package(distDir: string): Promise<void> {
  const indexPath = resolve(distDir, "index.html");
  const indexFile = await stat(indexPath);

  if (!indexFile.isFile() || indexFile.size === 0) {
    throw new Error(`H5 包入口必须是非空文件：${indexPath}`);
  }
}
