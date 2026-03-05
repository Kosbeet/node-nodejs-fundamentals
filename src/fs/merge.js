import path from "node:path";
import fsPromises from "node:fs/promises";

const DIR_NAME = "workspace";
const PARTS_DIR_NAME = "parts";
const MERGED_FILE_NAME = "merged.txt";

const CONFIG = {
  ext: ".txt",
  var: "--files",
};

const hasArg = () => {
  const args = process.argv.slice(2);
  const index = args.findIndex((arg) => arg === CONFIG.var);
  if (index === -1) return null;

  const result = [];
  const files = args.slice(index + 1);

  for (const file of files) {
    if (file.startsWith("--")) break;
    result.push(file);
  }

  return result
    .flatMap((file) => file.split(","))
    .map((file) => file.trim())
    .filter(Boolean)
    .map((file) => (file.endsWith(CONFIG.ext) ? file : `${file}${CONFIG.ext}`));
};

const validateDir = async (dirPath) => {
  try {
    const dir = await fsPromises.stat(dirPath);
    if (!dir.isDirectory()) throw new Error("FS operation failed");
  } catch {
    throw new Error("FS operation failed");
  }
};

const getFiles = async (partsPath) => {
  try {
    const files = await fsPromises.readdir(partsPath, { withFileTypes: true });
    const txtFiles = files
      .filter((file) => file.isFile() && file.name.endsWith(CONFIG.ext))
      .map((file) => file.name)
      .sort();

    if (!txtFiles.length) throw new Error("FS operation failed");
    return txtFiles;
  } catch {
    throw new Error("FS operation failed");
  }
};

const getContentFromFiles = async (partsPath) => {
  try {
    const files = await getFiles(partsPath);
    const requestedFiles = hasArg();

    const filesForMerge = requestedFiles === null ? files : requestedFiles;
    if (!filesForMerge.length) throw new Error("FS operation failed");

    const availableFiles = new Set(files);
    const isValid = filesForMerge.every((file) => availableFiles.has(file));
    if (!isValid) throw new Error("FS operation failed");

    const chunks = await Promise.all(
      filesForMerge.map((file) => fsPromises.readFile(path.join(partsPath, file), "utf-8")),
    );

    return chunks.join("");
  } catch {
    throw new Error("FS operation failed");
  }
};

const merge = async () => {
  const cwd = process.cwd();
  const workspace = path.resolve(cwd, DIR_NAME);
  const parts = path.resolve(workspace, PARTS_DIR_NAME);
  const merged = path.resolve(workspace, MERGED_FILE_NAME);

  await validateDir(workspace);
  await validateDir(parts);

  const content = await getContentFromFiles(parts);

  try {
    await fsPromises.writeFile(merged, content);
  } catch {
    throw new Error("FS operation failed");
  }
};

await merge();
