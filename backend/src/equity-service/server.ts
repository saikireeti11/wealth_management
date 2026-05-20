import { pool } from "../config/db";
import { env } from "../config/env";
import { logger } from "../utils/logger";
import { createEquityApp } from "./app";

const server = createEquityApp().listen(env.equityPort, () => {
  logger.info("Equity service listening", { port: env.equityPort });
});

const shutdown = async () => {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
