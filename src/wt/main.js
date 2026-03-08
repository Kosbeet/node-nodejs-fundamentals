import os from "node:os";
import path from "node:path";
import { Worker } from "node:worker_threads";
import fsPromises from "node:fs/promises";

const FILE = "data.json";
const WORKER_MODULE = "worker.js";

const readFile = async (fileName) => {
  const jsonString = await fsPromises.readFile(fileName);
  return JSON.parse(jsonString);
};
const getCPUCount = () => os.cpus().length;

const splitArr = (data, chunksCount) => {
  const chunks = Array.from({ length: chunksCount }, () => []);
  const baseSize = Math.floor(data.length / chunksCount);
  const remainder = data.length % chunksCount;

  let start = 0;
  for (let i = 0; i < chunksCount; i++) {
    const size = baseSize + (i < remainder ? 1 : 0);
    chunks[i] = data.slice(start, start + size);
    start += size;
  }

  return chunks;
};

const swap = (arr, i, j) => {
  [arr[i], arr[j]] = [arr[j], arr[i]];
};

const bubbleUp = (heap, index) => {
  while (index > 0) {
    const parent = Math.floor((index - 1) / 2);
    if (heap[parent][0] <= heap[index][0]) break;

    swap(heap, index, parent);
    index = parent;
  }
};

const bubbleDown = (heap, index) => {
  const length = heap.length;

  while (true) {
    let smallest = index;
    const left = 2 * index + 1;
    const right = 2 * index + 2;

    if (left < length && heap[left][0] < heap[smallest][0]) {
      smallest = left;
    }
    if (right < length && heap[right][0] < heap[smallest][0]) {
      smallest = right;
    }

    if (smallest === index) break;

    swap(heap, index, smallest);
    index = smallest;
  }
};

const heapPush = (heap, value, arrayIndex, elementIndex) => {
  heap.push([value, arrayIndex, elementIndex]);
  bubbleUp(heap, heap.length - 1);
};

const heapPop = (heap) => {
  if (heap.length === 0) return null;
  if (heap.length === 1) return heap.pop();

  const min = heap[0];
  heap[0] = heap.pop();
  bubbleDown(heap, 0);
  return min;
};

const mergeKSortedArrays = (arrays) => {
  const result = [];
  const heap = [];

  for (let i = 0; i < arrays.length; i++) {
    if (arrays[i].length > 0) {
      heapPush(heap, arrays[i][0], i, 0);
    }
  }
  while (heap.length > 0) {
    const [value, arrayIndex, elementIndex] = heapPop(heap);
    result.push(value);

    if (elementIndex + 1 < arrays[arrayIndex].length) {
      const nextValue = arrays[arrayIndex][elementIndex + 1];
      heapPush(heap, nextValue, arrayIndex, elementIndex + 1);
    }
  }

  return result;
};
const main = async () => {
  const filePath = path.resolve(process.cwd(), FILE);
  const workerPath = path.resolve(process.cwd(), "src", "wt", WORKER_MODULE);

  const cpuCount = getCPUCount();
  const data = await readFile(filePath);
  const chunks = splitArr(data, cpuCount);

  const workerPromises = chunks.map((chunk, index) => {
    return new Promise((resolve, reject) => {
      const worker = new Worker(workerPath);
      worker.on("message", (data) => resolve(data));
      worker.postMessage({ chunk, index });
    });
  });

  const results = (await Promise.all(workerPromises))
    .sort((a, b) => a.index - b.index)
    .map((result) => result.sorted);

  const finalResult = mergeKSortedArrays(results);
  console.log(finalResult);
};

await main();
