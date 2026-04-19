import { z } from "zod";
import { ApiError } from "../utils/apiError.js";

const isoDateString = z.string().refine((value) => !Number.isNaN(Date.parse(value)), {
  message: "timestamp must be a valid ISO date string"
});

export const logSchema = z.object({
  level: z.string().trim().min(1).transform((value) => value.toLowerCase()),
  message: z.string().trim().min(1),
  resourceId: z.string().trim().min(1),
  timestamp: isoDateString,
  traceId: z.string().trim().min(1),
  spanId: z.string().trim().min(1),
  commit: z.string().trim().min(1),
  metadata: z
    .object({
      parentResourceId: z.string().trim().min(1)
    })
    .passthrough()
}).passthrough();

export function validateLogPayload(payload) {
  return logSchema.parse(payload);
}

export function validateBulkPayload(payload, maxBulkSize) {
  const logs = Array.isArray(payload) ? payload : payload?.logs;

  if (!Array.isArray(logs)) {
    throw new ApiError(400, "Bulk payload must be an array or an object with a logs array");
  }

  if (logs.length === 0) {
    throw new ApiError(400, "Bulk payload must contain at least one log");
  }

  if (logs.length > maxBulkSize) {
    throw new ApiError(413, `Bulk payload exceeds max size of ${maxBulkSize}`);
  }

  return logs.map(validateLogPayload);
}
