import { elasticClient, logsIndex } from "../config/elastic.js";
import { ApiError } from "../utils/apiError.js";
import { publishLogIngested } from "./realtimeService.js";
import { validateBulkPayload, validateLogPayload } from "./logValidationService.js";
import { env } from "../config/env.js";

const exactFields = [
  "resourceId",
  "traceId",
  "spanId",
  "commit"
];

function normalizeLog(log) {
  return {
    ...log,
    level: log.level.toLowerCase(),
    timestamp: new Date(log.timestamp).toISOString(),
    ingestedAt: new Date().toISOString()
  };
}

export async function ingestLog(payload) {
  const log = normalizeLog(validateLogPayload(payload));

  const result = await elasticClient.index({
    index: logsIndex,
    document: log,
    refresh: false
  });

  publishLogIngested({ count: 1 });

  return {
    id: result._id,
    result: result.result
  };
}

export async function ingestManyLogs(payload) {
  const logs = validateBulkPayload(payload, env.maxBulkSize).map(normalizeLog);

  const operations = logs.flatMap((log) => [
    { index: { _index: logsIndex } },
    log
  ]);

  const result = await elasticClient.bulk({
    refresh: false,
    operations
  });

  if (result.errors) {
    const failedItems = result.items
      .map((item, index) => ({ item: item.index, inputIndex: index }))
      .filter(({ item }) => item?.error)
      .slice(0, 10);

    throw new ApiError(502, "Some logs failed to ingest into Elasticsearch", {
      failedCount: result.items.filter((item) => item.index?.error).length,
      failedItems
    });
  }

  publishLogIngested({ count: logs.length });

  return {
    ingested: logs.length,
    took: result.took
  };
}

function getPositiveInt(value, fallback, max) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }
  return Math.min(parsed, max);
}

function buildSearchQuery(query) {
  const {
    q,
    message,
    regex,
    level,
    timestamp,
    parentResourceId,
    startTime,
    endTime
  } = query;

  const must = [];
  const filter = [];

  if (q) {
    must.push({
      multi_match: {
        query: q,
        fields: ["fullText^2", "message^3"],
        type: "best_fields",
        operator: "and"
      }
    });
  }

  if (message) {
    must.push({
      match_phrase: {
        message
      }
    });
  }

  if (regex) {
    if (regex.length > 256) {
      throw new ApiError(400, "Regex query is too long. Keep it under 256 characters.");
    }

    must.push({
      regexp: {
        "message.keyword": {
          value: regex,
          case_insensitive: true,
          flags: "ALL"
        }
      }
    });
  }

  if (level) {
    filter.push({ term: { level: String(level).toLowerCase() } });
  }

  for (const field of exactFields) {
    if (query[field]) {
      filter.push({ term: { [field]: query[field] } });
    }
  }

  if (parentResourceId) {
    filter.push({ term: { "metadata.parentResourceId": parentResourceId } });
  }

  if (timestamp) {
    filter.push({ term: { timestamp } });
  }

  if (startTime || endTime) {
    const range = {};

    if (startTime) {
      range.gte = startTime;
    }

    if (endTime) {
      range.lte = endTime;
    }

    filter.push({
      range: {
        timestamp: range
      }
    });
  }

  if (!must.length && !filter.length) {
    return { match_all: {} };
  }

  return {
    bool: {
      must,
      filter
    }
  };
}

export async function searchLogs(queryParams) {
  const page = getPositiveInt(queryParams.page, 1, 100000);
  const limit = getPositiveInt(queryParams.limit, 50, 200);
  const from = (page - 1) * limit;

  const sortOrder = queryParams.sortOrder === "asc" ? "asc" : "desc";
  const query = buildSearchQuery(queryParams);

  const result = await elasticClient.search({
    index: logsIndex,
    from,
    size: limit,
    track_total_hits: true,
    sort: [{ timestamp: sortOrder }, { ingestedAt: sortOrder }],
    query,
    highlight: {
      fields: {
        message: {}
      },
      pre_tags: ["<mark>"],
      post_tags: ["</mark>"]
    }
  });

  const total =
    typeof result.hits.total === "number"
      ? result.hits.total
      : result.hits.total?.value || 0;

  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    data: result.hits.hits.map((hit) => ({
      id: hit._id,
      score: hit._score,
      highlight: hit.highlight,
      ...hit._source
    }))
  };
}

export async function getLogById(id) {
  try {
    const result = await elasticClient.get({
      index: logsIndex,
      id
    });

    return {
      id: result._id,
      ...result._source
    };
  } catch (error) {
    if (error.meta?.statusCode === 404) {
      throw new ApiError(404, "Log not found");
    }
    throw error;
  }
}

export async function getLogStats() {
  const result = await elasticClient.search({
    index: logsIndex,
    size: 0,
    track_total_hits: true,
    aggs: {
      levels: {
        terms: {
          field: "level",
          size: 10
        }
      },
      resources: {
        cardinality: {
          field: "resourceId"
        }
      }
    }
  });

  const total =
    typeof result.hits.total === "number"
      ? result.hits.total
      : result.hits.total?.value || 0;

  return {
    total,
    levels: result.aggregations.levels.buckets,
    uniqueResources: result.aggregations.resources.value
  };
}
