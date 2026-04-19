import {
  getLogById,
  getLogStats,
  ingestLog,
  ingestManyLogs,
  searchLogs
} from "../services/logService.js";
import { subscribeToLogIngested } from "../services/realtimeService.js";

export async function createLog(req, res) {
  if (Array.isArray(req.body)) {
    const result = await ingestManyLogs(req.body);
    res.status(201).json({
      success: true,
      ...result
    });
    return;
  }

  const result = await ingestLog(req.body);
  res.status(201).json({
    success: true,
    ...result
  });
}

export async function createLogsBulk(req, res) {
  const result = await ingestManyLogs(req.body);
  res.status(201).json({
    success: true,
    ...result
  });
}

export async function listLogs(req, res) {
  const result = await searchLogs(req.query);
  res.json({
    success: true,
    ...result
  });
}

export async function readLog(req, res) {
  const log = await getLogById(req.params.id);
  res.json({
    success: true,
    data: log
  });
}

export async function stats(req, res) {
  const result = await getLogStats();
  res.json({
    success: true,
    ...result
  });
}

export function streamLogs(req, res) {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no"
  });

  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);

  const unsubscribe = subscribeToLogIngested((payload) => {
    res.write(`event: log-ingested\ndata: ${JSON.stringify(payload)}\n\n`);
  });

  req.on("close", unsubscribe);
}
