import path from "node:path";
import fsPromises from "node:fs/promises";

const DIR_NAME = "workspace_restored";
const FILE_NAME = "snapshot.json";

const isExists = async (targetPath) => {
  try {
    await fsPromises.access(targetPath);
  } catch {
    throw new Error("FS operation failed");
  }
};

const ensureNotExists = async (targetPath) => {
  try {
    await fsPromises.access(targetPath);
    throw new Error("FS operation failed");
  } catch (error) {
    if (error?.code === "ENOENT") return;
    throw new Error("FS operation failed");
  }
};

const parseSnapshot = async (snapshotPath) => {
  try {
    const snapshot = await fsPromises.readFile(snapshotPath, "utf-8");
    const parsedSnapshot = JSON.parse(snapshot);

    if (!Array.isArray(parsedSnapshot?.entries)) {
      throw new Error("FS operation failed");
    }

    return parsedSnapshot;
  } catch {
    throw new Error("FS operation failed");
  }
};

const writeEntries = async (workspacePath, snapshotPath) => {
  try {
    const snapshot = await parseSnapshot(snapshotPath);
    const entries = snapshot.entries;

    await fsPromises.mkdir(workspacePath, { recursive: true });

    for (const entry of entries) {
      const { path: entryPath, type } = entry;
      const entryFullPath = path.join(workspacePath, entryPath);

      if (type === "file") {
        await fsPromises.mkdir(path.dirname(entryFullPath), { recursive: true });
        const contentBuffer = Buffer.from(entry.content, "base64");
        await fsPromises.writeFile(entryFullPath, contentBuffer);
      } else if (type === "directory") {
        await fsPromises.mkdir(entryFullPath, { recursive: true });
      } else {
        throw new Error("FS operation failed");
      }
    }
  } catch {
    throw new Error("FS operation failed");
  }
};

const restore = async () => {
  const cwd = process.cwd();
  const snapshotPath = path.join(cwd, FILE_NAME);
  const workspace = path.join(cwd, DIR_NAME);

  await isExists(snapshotPath);
  await ensureNotExists(workspace);
  await writeEntries(workspace, snapshotPath);
};

await restore();
