import "dotenv/config";

const toNumber = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export const env = {
  port: toNumber(process.env.PORT, 3000),
  elasticsearchUrl: process.env.ELASTICSEARCH_URL || "http://localhost:9200",
  elasticsearchIndex: process.env.ELASTICSEARCH_INDEX || "logs",
  logLevel: process.env.LOG_LEVEL || "info",
  maxBulkSize: toNumber(process.env.MAX_BULK_SIZE, 5000),
  enableRbac: process.env.ENABLE_RBAC === "true",
  nodeEnv: process.env.NODE_ENV || "development"
};
