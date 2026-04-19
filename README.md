# Log Ingestor and Query Interface

A professional take-home assignment implementation for high-throughput structured log ingestion and fast querying using:

```txt
Node.js + Express + React + Elasticsearch
```

The ingestion API runs on port `3000` by default, as required.

## Features

- HTTP log ingestion on `POST /logs`
- Bulk ingestion on `POST /logs/bulk`
- Elasticsearch index auto-creation with production-minded mappings
- Full-text search across log content
- Message phrase search
- Regex search on messages
- Filters for `level`, `resourceId`, `timestamp`, `traceId`, `spanId`, `commit`, and `metadata.parentResourceId`
- Date range filtering with `startTime` and `endTime`
- Combined filters
- Pagination and sorting
- React query interface
- Real-time ingestion counter using Server-Sent Events
- Optional role-based access control
- Synthetic log generator and load script

## Project Structure

```txt
.
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   └── styles/
│   └── package.json
├── scripts/
│   ├── generateLogs.js
│   ├── loadLogs.js
│   └── logFactory.js
├── docs/
│   ├── API.md
│   └── SYSTEM_DESIGN.md
├── docker-compose.yml
└── package.json
```

## What Elasticsearch Does Here

Elasticsearch is the database and search engine for logs.

Instead of saving logs in MongoDB or a SQL table, the API indexes every log document into Elasticsearch. Elasticsearch stores those documents in an index named `logs`.

The important idea is mapping:

```txt
keyword fields  -> exact filters
text fields     -> full-text search
date fields     -> time range search
```

In this project:

```txt
level, resourceId, traceId, spanId, commit, metadata.parentResourceId
  are keyword fields

message
  is a text field for full-text search

timestamp
  is a date field for range queries
```

That is why queries like these are fast:

```txt
level = error
resourceId = server-1234
message contains "Failed to connect"
timestamp between two dates
```

## Prerequisites

- Node.js 20 or newer
- npm
- Elasticsearch running locally on port `9200`

The easiest Elasticsearch setup is Docker:

```bash
docker compose up -d
```

If Docker is not installed, install Elasticsearch manually and run it at:

```txt
http://localhost:9200
```

## Setup

Install dependencies:

```bash
npm install
```

Create backend environment file:

```bash
copy backend\.env.example backend\.env
```

Start Elasticsearch:

```bash
docker compose up -d
```

Start backend and frontend together:

```bash
npm run dev
```

Backend:

```txt
http://localhost:3000
```

Frontend:

```txt
http://localhost:5173
```

## Production-Style Run

Build the React app:

```bash
npm run build
```

Start the Express server:

```bash
npm start
```

Then open:

```txt
http://localhost:3000
```

Express serves the built React UI from the same port.

## API Examples

Health check:

```bash
curl http://localhost:3000/health
```

Ingest one log:

```bash
curl -X POST http://localhost:3000/logs ^
  -H "Content-Type: application/json" ^
  -d "{\"level\":\"error\",\"message\":\"Failed to connect to DB\",\"resourceId\":\"server-1234\",\"timestamp\":\"2023-09-15T08:00:00Z\",\"traceId\":\"abc-xyz-123\",\"spanId\":\"span-456\",\"commit\":\"5e5342f\",\"metadata\":{\"parentResourceId\":\"server-0987\"}}"
```

Find all error logs:

```bash
curl "http://localhost:3000/logs?level=error"
```

Search message phrase:

```bash
curl "http://localhost:3000/logs?message=Failed%20to%20connect"
```

Find logs by resource:

```bash
curl "http://localhost:3000/logs?resourceId=server-1234"
```

Date range:

```bash
curl "http://localhost:3000/logs?startTime=2025-09-10T00:00:00Z&endTime=2025-09-15T23:59:59Z"
```

Combined filters:

```bash
curl "http://localhost:3000/logs?level=error&resourceId=server-1234&q=database"
```

Regex search:

```bash
curl "http://localhost:3000/logs?regex=.*timeout.*"
```

## Generating Lots Of Logs

Send synthetic logs directly into the API:

```bash
npm run seed -- --count=50000 --batch=1000
```

Generate an NDJSON file:

```bash
npm run generate -- --count=10000 --output=logs.ndjson
```

The load script sends logs in batches to `/logs/bulk`, which is much more efficient than sending one HTTP request per log.

## Handling Ongoing High-Volume Ingestion

This implementation uses these efficiency choices:

- bulk ingestion endpoint to reduce HTTP overhead
- Elasticsearch bulk API for fast writes
- `refresh: false` during ingestion so writes are not forced to refresh one by one
- index mappings that use `keyword` for fast exact filters
- query filters inside Elasticsearch `filter` context for cache-friendly structured search
- pagination to avoid returning huge result sets at once

In a larger production system, the next step would be adding a queue such as Kafka or RabbitMQ between log producers and the API.

## Optional RBAC

Set this in `backend/.env`:

```txt
ENABLE_RBAC=true
```

Then send one of these headers:

```txt
x-role: admin
x-role: ingestor
x-role: viewer
```

## More Docs

- [API reference](docs/API.md)
- [System design](docs/SYSTEM_DESIGN.md)
