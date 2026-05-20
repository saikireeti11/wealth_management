import { pool } from "../config/db";
import { env } from "../config/env";
import { logger } from "../utils/logger";
import { createMainApp } from "./app";
import { redisClient } from "../utils/redis";
let server: ReturnType<ReturnType<typeof createMainApp>["listen"]> | undefined;

const start = async (): Promise<void> => {
  await pool.query("SELECT 1");
  server = createMainApp().listen(env.mainPort, () =>
    logger.info("Main server listening", { port: env.mainPort }),
  );
};

const shutdown = async (): Promise<void> => {
  logger.info("Shutting down main server");
  if (!server) {
    await pool.end();
    process.exit(0);
  }
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
};

void start().catch(async (error) => {
  logger.error("Main server failed to start", {
    name: error instanceof Error ? error.name : "UnknownError",
    message: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined,
    raw: String(error),
  });
  await pool.end();
  process.exit(1);
});

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
