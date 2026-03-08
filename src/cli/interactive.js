import readline from "readline";
import process from "process";

const CONFIG = {
  prompt: "> ",
};

const getCwd = () => console.log(process.cwd());
const getCurrentDate = () => console.log(new Date().toISOString());

const getUptime = () => console.log(`Uptime: ${process.uptime().toFixed(2)}s`);

const sayGoodbye = () => console.log("Goodbye!");

const unknownCommand = () => console.log("Unknown command");

const createCommands = (rl) => {
  return {
    cwd: getCwd,
    date: getCurrentDate,
    uptime: getUptime,
    goodbye: sayGoodbye,
    exit: () => {
      rl.close();
    },
    "?": unknownCommand,
  };
};
const interactive = () => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: CONFIG.prompt,
  });

  const handleCommands = createCommands(rl);

  rl.on("line", (input) => {
    const command = input.trim().toLowerCase();
    if (handleCommands[command]) handleCommands[command]();
    else handleCommands["?"]();
    rl.prompt();
  });

  process.on("SIGINT", () => rl.close());

  rl.on("close", () => {
    sayGoodbye();
    process.exit(0);
  });
  rl.prompt();
};
interactive();
