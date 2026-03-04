import fsPromises from "node:fs/promises";
import path from "node:path";

const DIR_NAME = "workspace";
const SNAPSHOT = "snapshot.json";

const normalizePath = (filePath) => filePath.replace(/\\/g, "/");

const createFileEntry = async (filePath, relativePath) => {
  try {
    const buffer = await fsPromises.readFile(filePath);
    return {
      path: relativePath,
      type: "file",
      size: buffer.length,
      content: buffer.toString("base64"),
    };
  } catch {
    throw new Error("FS operation failed");
  }
};

const createDirEntry = async (relativePath) => ({
  path: relativePath,
  type: "directory",
});

const getFiles = async (basePath, dirPath) => {
  const entries = [];
  try {
    const items = await fsPromises.readdir(dirPath, { withFileTypes: true });

    for (const item of items) {
      const itemPath = path.resolve(dirPath, item.name);
      const relativePath = normalizePath(path.relative(basePath, itemPath));
      if (item.isFile()) {
        const entry = await createFileEntry(itemPath, relativePath);
        entries.push(entry);
      } else if (item.isDirectory()) {
        const entry = await createDirEntry(relativePath);
        entries.push(entry);
        const subEntries = await getFiles(basePath, itemPath);
        entries.push(...subEntries);
      }
    }
  } catch {
    throw new Error("FS operation failed");
  }

  return entries;
};

const validateDir = async (dirPath) => {
  try {
    const dir = await fsPromises.stat(dirPath);
    if (!dir.isDirectory()) throw new Error("FS operation failed");
  } catch (error) {
    throw new Error("FS operation failed");
  }
};

const snapshot = async () => {
  const cwd = process.cwd();
  const workspacePath = path.resolve(cwd, DIR_NAME);
  const snapshotPath = path.resolve(cwd, SNAPSHOT);

  await validateDir(workspacePath);

  const entries = await getFiles(workspacePath, workspacePath);
  const data = {
    rootPath: normalizePath(workspacePath),
    entries,
  };
  try {
    await fsPromises.writeFile(snapshotPath, JSON.stringify(data, null, 2));
  } catch {
    throw new Error("FS operation failed");
  }
};

await snapshot();
