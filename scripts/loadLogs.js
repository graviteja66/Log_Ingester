import { createLogs } from "./logFactory.js";

function getArg(name, fallback) {
  const prefix = `--${name}=`;
  const found = process.argv.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length) : fallback;
}

const apiUrl = getArg("url", "http://localhost:3000");
const count = Number.parseInt(getArg("count", "10000"), 10);
const batchSize = Number.parseInt(getArg("batch", "1000"), 10);

if (!Number.isFinite(count) || count <= 0) {
  console.error("count must be a positive number");
  process.exit(1);
}

if (!Number.isFinite(batchSize) || batchSize <= 0) {
  console.error("batch must be a positive number");
  process.exit(1);
}

async function postBatch(logs) {
  const response = await fetch(`${apiUrl}/logs/bulk`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ logs })
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `HTTP ${response.status}`);
  }

  return data;
}

async function main() {
  const startedAt = Date.now();
  let sent = 0;

  while (sent < count) {
    const nextBatchSize = Math.min(batchSize, count - sent);
    const logs = createLogs(nextBatchSize);
    const result = await postBatch(logs);
    sent += nextBatchSize;

    console.log(
      `Sent ${sent}/${count} logs. Last batch: ${result.ingested} logs in ${result.took}ms Elasticsearch time.`
    );
  }

  const seconds = (Date.now() - startedAt) / 1000;
  const rate = Math.round(count / seconds);
  console.log(`Finished ${count} logs in ${seconds.toFixed(2)}s (${rate} logs/sec).`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
