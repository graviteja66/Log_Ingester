import { Client } from "@elastic/elasticsearch";
import { env } from "./env.js";
import { logger } from "./logger.js";

export const elasticClient = new Client({
  node: env.elasticsearchUrl,
  requestTimeout: 30000,
  maxRetries: 3
});

export const logsIndex = env.elasticsearchIndex;

const logsMapping = {
  settings: {
    index: {
      number_of_shards: 1,
      number_of_replicas: 0,
      refresh_interval: "1s"
    },
    analysis: {
      normalizer: {
        lowercase_normalizer: {
          type: "custom",
          filter: ["lowercase"]
        }
      }
    }
  },
  mappings: {
    dynamic: true,
    properties: {
      level: {
        type: "keyword",
        normalizer: "lowercase_normalizer",
        copy_to: "fullText"
      },
      message: {
        type: "text",
        copy_to: "fullText",
        fields: {
          keyword: {
            type: "keyword",
            ignore_above: 4096
          }
        }
      },
      resourceId: {
        type: "keyword",
        copy_to: "fullText"
      },
      timestamp: {
        type: "date"
      },
      traceId: {
        type: "keyword",
        copy_to: "fullText"
      },
      spanId: {
        type: "keyword",
        copy_to: "fullText"
      },
      commit: {
        type: "keyword",
        copy_to: "fullText"
      },
      metadata: {
        properties: {
          parentResourceId: {
            type: "keyword",
            copy_to: "fullText"
          }
        }
      },
      ingestedAt: {
        type: "date"
      },
      fullText: {
        type: "text"
      }
    }
  }
};

export async function waitForElasticsearch(retries = 30, delayMs = 1000) {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await elasticClient.ping();
      return;
    } catch (error) {
      if (attempt === retries) {
        throw error;
      }

      logger.warn(
        { attempt, retries, elasticsearchUrl: env.elasticsearchUrl },
        "Waiting for Elasticsearch to become available"
      );
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

export async function ensureLogsIndex() {
  const exists = await elasticClient.indices.exists({ index: logsIndex });

  if (!exists) {
    await elasticClient.indices.create({
      index: logsIndex,
      ...logsMapping
    });
    logger.info({ index: logsIndex }, "Created Elasticsearch logs index");
    return;
  }

  logger.info({ index: logsIndex }, "Elasticsearch logs index already exists");
}
