import { cp, mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { verifyH5Package } from "../verify-h5-package/index.ts";

export async function publishH5Package(sourceDir: string, destination: string): Promise<void> {
  const parentDir = dirname(destination);
  await mkdir(parentDir, { recursive: true });
  const workDir = await mkdtemp(join(parentDir, ".publish-"));
  const stagedDir = join(workDir, "next");
  const previousDir = join(workDir, "previous");
  let keepBackup = false;

  try {
    await cp(sourceDir, stagedDir, { recursive: true });
    await verifyH5Package(stagedDir);

    let hadPrevious = false;
    try {
      await rename(destination, previousDir);
      hadPrevious = true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
        throw error;
      }
    }

    try {
      await rename(stagedDir, destination);
    } catch (error) {
      if (hadPrevious) {
        try {
          await rename(previousDir, destination);
        } catch (rollbackError) {
          keepBackup = true;
          throw new AggregateError([error, rollbackError], `旧 H5 包保留在：${previousDir}`);
        }
      }
      throw error;
    }
  } finally {
    if (!keepBackup) {
      await rm(workDir, { recursive: true, force: true });
    }
  }
}
