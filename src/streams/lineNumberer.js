import { Transform } from "node:stream";

const lineNumberer = () => {
  let buffer = "";
  let lineNumber = 1;

  const transform = new Transform({
    transform(chunk, encoding, callback) {
      const text = chunk.toString();
      buffer += text;
      const lines = buffer.split("\n");
      buffer = lines.pop();
      for (let line of lines) {
        this.push(`${lineNumber} | ${line}\n`);
        lineNumber++;
      }
      callback();
    },
    flush(callback) {
      if (buffer) {
        this.push(`${lineNumber} | ${buffer}`);
      }
      callback();
    },
  });

  process.stdin.pipe(transform).pipe(process.stdout);
};

lineNumberer();

//"streams:lineNumberer": "echo 'hello\nworld' | node src/streams/lineNumberer.js",
