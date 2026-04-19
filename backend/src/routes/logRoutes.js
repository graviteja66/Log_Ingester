import { Router } from "express";
import {
  createLog,
  createLogsBulk,
  listLogs,
  readLog,
  stats,
  streamLogs
} from "../controllers/logController.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requirePermission } from "../middleware/rbac.js";

export const logRouter = Router();

logRouter.get("/", requirePermission("query"), asyncHandler(listLogs));
logRouter.get("/stats", requirePermission("query"), asyncHandler(stats));
logRouter.get("/stream", requirePermission("query"), streamLogs);
logRouter.get("/:id", requirePermission("query"), asyncHandler(readLog));
logRouter.post("/", requirePermission("ingest"), asyncHandler(createLog));
logRouter.post("/bulk", requirePermission("ingest"), asyncHandler(createLogsBulk));
