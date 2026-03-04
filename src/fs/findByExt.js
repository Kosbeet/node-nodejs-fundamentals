import path from "node:path";
import fsPromises from "node:fs/promises";

const CONFIG = {
  ext: ".txt",
  var: "--ext",
};
const DIR_NAME = "workspace";

const validateDir = async (dirPath) => {
  try {
    const dir = await fsPromises.stat(dirPath);
    if (!dir.isDirectory()) throw new Error("FS operation failed");
  } catch (error) {
    throw new Error("FS operation failed");
  }
};
const parseArg = () => {
  const args = process.argv.slice(2);
  const index = args.findIndex((arg) => arg === CONFIG.var);
  if (index === -1 || index >= args.length - 1) return CONFIG.ext;

  const ext = args[index + 1];
  return ext.startsWith(".") ? ext : `.${ext}`;
};

const getFiles = async (ext, dirPath, basePath) => {
  const entries = [];
  try {
    const items = await fsPromises.readdir(dirPath, { withFileTypes: true });
    for (let item of items) {
      const fullPath = path.join(dirPath, item.name);
      if (item.isFile() && item.name.endsWith(ext)) {
        const relativePath = path.relative(basePath, fullPath);
        entries.push(relativePath);
      } else if (item.isDirectory()) {
        const subEntries = await getFiles(ext, fullPath, basePath);
        entries.push(...subEntries);
      }
    }
  } catch {
    throw new Error("FS operation failed");
  }
  return entries;
};

const findByExt = async () => {
  const ext = parseArg();
  const workspacePath = path.resolve(process.cwd(), DIR_NAME);
  await validateDir(workspacePath);
  const entries = await getFiles(ext, workspacePath, workspacePath);
  entries.sort().forEach((item) => console.log(item));
};

await findByExt();
