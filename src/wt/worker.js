import { parentPort } from "worker_threads";

// Receive array from main thread
// Sort in ascending order
// Send back to main thread

parentPort.on("message", (data) => {
  const { index, chunk } = data;
  const sorted = chunk.sort((a, b) => a - b);
  parentPort.postMessage({ index, sorted });
  parentPort.close();
});
