import path from "node:path";
import fsPromises from "node:fs/promises";
import crypto from "node:crypto";
import { pipeline } from "node:stream/promises";
import fs from "node:fs";

const FILE = "checksums.json";

const RESULT = {
  OK: "OK",
  FAIL: "FAIL",
};

const calculateHash = async (filePath) => {
  const hash = crypto.createHash("sha256");
  try {
    await pipeline(fs.createReadStream(filePath), hash);
    return hash.digest("hex");
  } catch (error) {
    throw new Error();
  }
};
const readFile = async (targetPath) => {
  try {
    const data = await fsPromises.readFile(targetPath, "utf-8");
    return JSON.parse(data);
  } catch {
    throw new Error("FS operation failed");
  }
};

const validateChecksums = async (checksum) => {
  for (let [fileName, hash] of Object.entries(checksum)) {
    try {
      const fileHash = await calculateHash(fileName);
      if (fileHash === hash) {
        console.log(`${fileName} - ${RESULT.OK}`);
      } else {
        console.log(`${fileName} - ${RESULT.FAIL}`);
      }
    } catch (error) {
      console.log(`${fileName} - ${RESULT.FAIL}`);
    }
  }
};
const verify = async () => {
  const cwd = process.cwd();
  const checksumsPath = path.resolve(cwd, FILE);

  const checksums = await readFile(checksumsPath);
  await validateChecksums(checksums);
};
await verify();

// For checksum.json from task

// To test this script in bash:
// echo "hello" > file1.txt
// echo "world" > file2.txt
// to get OK + OK use:
// echo -n "world" > file2.txt

// or delete \n at the end of file2.txt
