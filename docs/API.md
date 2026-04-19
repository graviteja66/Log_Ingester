# API Reference

Base URL:

```txt
http://localhost:3000
```

## Health

```txt
GET /health
```

Returns API and Elasticsearch index health.

## Ingest One Log

```txt
POST /logs
Content-Type: application/json
```

```json
{
  "level": "error",
  "message": "Failed to connect to DB",
  "resourceId": "server-1234",
  "timestamp": "2023-09-15T08:00:00Z",
  "traceId": "abc-xyz-123",
  "spanId": "span-456",
  "commit": "5e5342f",
  "metadata": {
    "parentResourceId": "server-0987"
  }
}
```

## Ingest Many Logs

```txt
POST /logs/bulk
Content-Type: application/json
```

```json
{
  "logs": [
    {
      "level": "error",
      "message": "Failed to connect to DB",
      "resourceId": "server-1234",
      "timestamp": "2023-09-15T08:00:00Z",
      "traceId": "abc-xyz-123",
      "spanId": "span-456",
      "commit": "5e5342f",
      "metadata": {
        "parentResourceId": "server-0987"
      }
    }
  ]
}
```

## Query Logs

```txt
GET /logs
```

Supported query parameters:

```txt
q                    Full-text search across indexed log text
message              Phrase search inside message
regex                Regex search against message.keyword
level                Exact level filter
resourceId           Exact resource filter
timestamp            Exact timestamp filter
traceId              Exact trace filter
spanId               Exact span filter
commit               Exact commit filter
parentResourceId     Exact metadata.parentResourceId filter
startTime            Date range lower bound
endTime              Date range upper bound
page                 Page number, defaults to 1
limit                Page size, defaults to 50, max 200
sortOrder            desc or asc, defaults to desc
```

Examples:

```txt
GET /logs?level=error
GET /logs?message=Failed%20to%20connect
GET /logs?resourceId=server-1234
GET /logs?startTime=2025-09-10T00:00:00Z&endTime=2025-09-15T23:59:59Z
GET /logs?level=error&resourceId=server-1234&q=database
GET /logs?regex=.*timeout.*
```

## Stats

```txt
GET /logs/stats
```

Returns total log count, counts by level, and unique resource count.

## Real-Time Events

```txt
GET /logs/stream
```

Server-Sent Events stream. The UI uses this to increment the live ingestion counter.
