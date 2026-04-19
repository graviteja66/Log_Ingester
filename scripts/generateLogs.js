import fs from "node:fs";
import { createLogs } from "./logFactory.js";

function getArg(name, fallback) {
  const prefix = `--${name}=`;
  const found = process.argv.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length) : fallback;
}

const count = Number.parseInt(getArg("count", "1000"), 10);
const output = getArg("output", "logs.ndjson");

if (!Number.isFinite(count) || count <= 0) {
  console.error("count must be a positive number");
  process.exit(1);
}

const stream = fs.createWriteStream(output, { encoding: "utf8" });

for (const log of createLogs(count)) {
  stream.write(`${JSON.stringify(log)}\n`);
}

stream.end(() => {
  console.log(`Generated ${count} logs at ${output}`);
});
