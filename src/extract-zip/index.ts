import { execFile } from "node:child_process";
import { cp, mkdir, mkdtemp, rm } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { promisify } from "node:util";

const runFile = promisify(execFile);

export async function extractZip(
  filePath: string,
  outputDir: string,
): Promise<string> {
  const archivePath = resolve(filePath);
  const destination = resolve(outputDir);
  const parentDir = dirname(destination);

  await mkdir(parentDir, { recursive: true });
  const tempDir = await mkdtemp(join(parentDir, ".extract-"));

  try {
    if (process.platform === "win32") {
      await runFile("tar.exe", ["-xf", archivePath, "-C", tempDir]);
    } else {
      await runFile("unzip", ["-oq", archivePath, "-d", tempDir]);
    }

    await cp(tempDir, destination, { recursive: true });
    return destination;
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}
