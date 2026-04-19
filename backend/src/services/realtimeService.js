import { EventEmitter } from "node:events";

const emitter = new EventEmitter();
emitter.setMaxListeners(200);

export function publishLogIngested(payload) {
  emitter.emit("log-ingested", {
    event: "log-ingested",
    timestamp: new Date().toISOString(),
    ...payload
  });
}

export function subscribeToLogIngested(listener) {
  emitter.on("log-ingested", listener);
  return () => emitter.off("log-ingested", listener);
}
