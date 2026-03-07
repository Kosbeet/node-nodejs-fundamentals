import { Transform } from "node:stream";

const CONFIG = {
  var: "--pattern",
};

const getArgs = () => {
  const args = process.argv.slice(2);

  const index = args.indexOf(CONFIG.var);
  if (index === -1 || index + 1 >= args.length) return undefined;

  return args[index + 1];
};
const filter = () => {
  const args = getArgs();
  if (args === undefined) process.exit(1);
  let buffer = "";

  const transform = new Transform({
    transform(chunk, encoding, callback) {
      const text = chunk.toString();
      buffer += text;
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      for (const line of lines) {
        if (line.includes(args)) {
          this.push(line + "\n");
        }
      }
      callback();
    },
    flush(callback) {
      if (buffer.length > 0 && buffer.includes(args)) {
        this.push(buffer);
      }
      callback();
    },
  });
  process.stdin.pipe(transform).pipe(process.stdout);
};

filter();

// "streams:filter": "echo 'hello\nworld\ntest' | node src/streams/filter.js --pattern test"
