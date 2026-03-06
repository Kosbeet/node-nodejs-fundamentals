import path from "node:path";
import fs from "node:fs";
import fsPromises from "node:fs/promises";
import zlib from "node:zlib";

const FILE = "archive.br";
const DIR = "workspace";
const SRC_DIR = "toCompress";
const DIST_DIR = "compressed";

const mkdir = async (path) => {
  await fsPromises.mkdir(path, { recursive: true });
};

const validateDir = async (dirPath) => {
  try {
    const dir = await fsPromises.stat(dirPath);
    if (!dir.isDirectory()) throw new Error("FS operation failed");
  } catch (error) {
    throw new Error("FS operation failed");
  }
};

const normalizePath = (filePath) => filePath.replace(/\\/g, "/");

const getFiles = async (basePath, dirPath) => {
  const files = [];
  try {
    const items = await fsPromises.readdir(dirPath, { withFileTypes: true });

    for (const item of items) {
      const itemPath = path.resolve(dirPath, item.name);
      const relativePath = normalizePath(path.relative(basePath, itemPath));
      if (item.isFile()) {
        files.push({
          type: "file",
          itemPath,
          relativePath,
        });
      } else if (item.isDirectory()) {
        const subEntries = await getFiles(basePath, itemPath);
        if (subEntries.length === 0) {
          files.push({
            type: "dir",
            relativePath,
          });
        } else {
          files.push(...subEntries);
        }
      }
    }
  } catch {
    throw new Error("FS operation failed");
  }

  return files;
};

const writeFileToStream = async (file, compressStream) => {
  const { type, relativePath, itemPath } = file;

  if (type === "dir") {
    compressStream.write(`${relativePath}/\n-1\n`);
    return;
  }

  const stats = await fsPromises.stat(itemPath);
  compressStream.write(`${relativePath}\n${stats.size}\n`);

  const fileStream = fs.createReadStream(itemPath);
  fileStream.pipe(compressStream, { end: false });

  await new Promise((resolve, reject) => {
    fileStream.on("end", resolve);
    fileStream.on("error", reject);
  });
};

const createArchiveStream = (distPath) => {
  const writeStream = fs.createWriteStream(distPath);
  const compressStream = zlib.createBrotliCompress();

  compressStream.pipe(writeStream);

  return { writeStream, compressStream };
};

const compressDir = async () => {
  const cwd = process.cwd();
  const distPath = path.resolve(cwd, DIR, DIST_DIR);
  const srcPath = path.resolve(cwd, DIR, SRC_DIR);
  const distFile = path.resolve(distPath, FILE);

  await mkdir(distPath);
  await validateDir(srcPath);
  const files = await getFiles(srcPath, srcPath);

  const { writeStream, compressStream } = createArchiveStream(distFile);

  try {
    for (const file of files) {
      await writeFileToStream(file, compressStream);
    }

    compressStream.end();

    await new Promise((resolve, reject) => {
      writeStream.on("finish", resolve);
      writeStream.on("error", reject);
    });
  } catch {
    writeStream.destroy();
    compressStream.destroy();
    throw new Error("Failed to compress directory");
  }
};

await compressDir();
