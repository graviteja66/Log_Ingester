# System Design

## Goal

The system ingests structured JSON logs over HTTP, stores them in Elasticsearch, and exposes a query interface for fast search using both full-text and structured filters.

## Architecture

```txt
Log producer / load script
        |
        | POST /logs or POST /logs/bulk
        v
Express API on port 3000
        |
        | index / bulk API
        v
Elasticsearch logs index
        ^
        | GET /logs
        |
React query console
```

## Why Elasticsearch

Elasticsearch is designed for high-volume event data and search-heavy workloads. It is a strong fit because logs need:

- full-text search on `message`
- exact filters on fields like `level`, `resourceId`, `traceId`, and `commit`
- date range filters on `timestamp`
- fast sorting by time
- scalable bulk writes

## Index Mapping

The backend creates the `logs` index on startup if it does not exist.

Field choices:

```txt
message                      text + keyword subfield
level                        keyword
resourceId                   keyword
timestamp                    date
traceId                      keyword
spanId                       keyword
commit                       keyword
metadata.parentResourceId    keyword
fullText                     text
```

`text` fields are tokenized for full-text search. `keyword` fields are stored as exact values and are ideal for filters. `date` fields support efficient range queries.

The `fullText` field is populated with Elasticsearch `copy_to`. This lets `/logs?q=...` search across the most useful fields without storing an extra visible property in each document.

## Ingestion Design

The API supports:

- `POST /logs` for single log ingestion
- `POST /logs/bulk` for high-throughput ingestion
- array payloads on `POST /logs` for evaluator convenience

Bulk ingestion is important because inserting logs one by one creates unnecessary HTTP and database overhead. `/logs/bulk` converts each batch into Elasticsearch bulk operations and sends them in one request.

The backend uses `refresh: false` for ingestion. This lets Elasticsearch refresh the index on its normal refresh interval instead of forcing every write to be immediately searchable. That improves write throughput.

## Query Design

The search endpoint builds one Elasticsearch `bool` query:

- `must` contains full-text search clauses like `multi_match`, `match_phrase`, and `regexp`
- `filter` contains exact filters and timestamp ranges

Filters do not affect relevance scoring and are cache-friendly. This keeps structured filtering fast.

## Scalability Notes

For a local take-home assignment the index uses one shard and zero replicas. For production-like usage:

- increase shards based on expected index size
- use replicas for high availability
- split logs into time-based indices such as `logs-2026.04.19`
- use index lifecycle management to archive or delete old logs
- put a queue such as Kafka or RabbitMQ between producers and the API for burst absorption
- use multiple API instances behind a load balancer

## Real-Time Searching

The backend exposes a Server-Sent Events stream at `/logs/stream`. Whenever ingestion succeeds, the API broadcasts a small event. The UI uses this for a live ingestion counter.

## Role-Based Access

Role-based access is available through `ENABLE_RBAC=true`.

Roles:

```txt
admin       ingest and query
ingestor    ingest only
viewer      query only
```

When enabled, send an `x-role` header with API requests.
