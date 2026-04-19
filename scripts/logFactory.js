const levels = ["error", "warn", "info", "debug"];

const messages = [
  "Failed to connect to DB after retry window",
  "Payment service request completed within threshold",
  "Cache miss triggered fallback fetch",
  "User session validation failed",
  "API gateway returned upstream timeout",
  "Background worker processed queue batch",
  "Database connection pool reached warning limit",
  "Feature flag evaluated for tenant",
  "File upload scan completed",
  "Search index refresh completed"
];

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function randomHex(length) {
  const chars = "0123456789abcdef";
  let value = "";

  for (let index = 0; index < length; index += 1) {
    value += chars[Math.floor(Math.random() * chars.length)];
  }

  return value;
}

function pad(value, length = 4) {
  return String(value).padStart(length, "0");
}

export function createLog(index = 0) {
  const level = randomItem(levels);
  const resourceNumber = (index % 500) + 1;
  const parentNumber = (index % 80) + 1;
  const now = Date.now();
  const timestamp = new Date(now - Math.floor(Math.random() * 1000 * 60 * 60 * 24 * 30));

  return {
    level,
    message: randomItem(messages),
    resourceId: `server-${pad(resourceNumber)}`,
    timestamp: timestamp.toISOString(),
    traceId: `trace-${randomHex(12)}`,
    spanId: `span-${randomHex(8)}`,
    commit: randomHex(7),
    metadata: {
      parentResourceId: `server-${pad(parentNumber)}`
    }
  };
}

export function createLogs(count) {
  return Array.from({ length: count }, (_, index) => createLog(index));
}
