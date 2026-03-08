import process from "process";

const CONFIG = {
  duration: 5000,
  interval: 100,
  length: 30,
  color: null,
};

const hexToRgb = (color) => {
  const isValid = /^#?([0-9A-F]{3}){1,2}$/i.test(color);
  if (!isValid) return null;

  const cleanHex = color.startsWith("#") ? color.slice(1) : color;
  const hex =
    cleanHex.length === 3
      ? cleanHex
          .split("")
          .map((c) => c + c)
          .join("")
      : cleanHex;
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return { r, g, b };
};

const getAnsiColor = (rgb) => {
  if (!rgb) return "";
  return `\x1b[38;2;${rgb.r};${rgb.g};${rgb.b}m`;
};

const parseArgs = () => {
  const arr = process.argv;
  for (let i = 2; i < arr.length; i++) {
    const arg = arr[i];
    const nextArg = arr[i + 1];
    if (arg === "--duration" && nextArg) {
      const value = parseInt(nextArg);
      if (!isNaN(value) && value > 0) CONFIG.duration = value;
      i++;
    } else if (arg === "--interval" && nextArg) {
      const value = parseInt(nextArg);
      if (!isNaN(value) && value > 0) CONFIG.interval = value;
      i++;
    } else if (arg === "--length" && nextArg) {
      const value = parseInt(nextArg);
      if (!isNaN(value) && value > 0) CONFIG.length = value;
      i++;
    } else if (arg === "--color" && nextArg) {
      CONFIG.color = hexToRgb(nextArg);
      i++;
    }
  }
};

const drawProgress = (percent) => {
  const filledCount = Math.round((percent / 100) * CONFIG.length);
  const emptyCount = CONFIG.length - filledCount;
  const filled = "█".repeat(filledCount);
  const empty = " ".repeat(emptyCount);
  const colorStart = getAnsiColor(CONFIG.color);
  const colorReset = "\x1b[0m";
  process.stdout.write(
    `[${colorStart}${filled}${colorReset}${empty}] ${Math.round(percent)}%\r`,
  );
};
const progress = () => {
  parseArgs();

  const startTime = Date.now();
  let timer = setInterval(() => {
    const elapsedTime = Date.now() - startTime;
    const percent = Math.min(100, (elapsedTime / CONFIG.duration) * 100);
    drawProgress(percent);
    if (percent >= 100) {
      clearInterval(timer);
      process.stdout.write("\nDone!\n");
    }
  }, CONFIG.interval);
};

progress();
