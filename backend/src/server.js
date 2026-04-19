import { createApp } from "./app.js";
import { ensureLogsIndex, waitForElasticsearch } from "./config/elastic.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

async function startServer() {
  await waitForElasticsearch();
  await ensureLogsIndex();

  const app = createApp();

  app.listen(env.port, () => {
    logger.info(
      {
        port: env.port,
        elasticsearchUrl: env.elasticsearchUrl,
        index: env.elasticsearchIndex
      },
      "Log ingestor API is running"
    );
  });
}

startServer().catch((error) => {
  logger.fatal({ error }, "Failed to start server");
  process.exit(1);
});
