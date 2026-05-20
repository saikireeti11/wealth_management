type LogMeta = Record<string, unknown> | undefined;
const write = (
  level: "info" | "warn" | "error",
  message: string,
  meta?: LogMeta,
): void => {
  const line = JSON.stringify({
    level,
    message,
    timestamp: new Date().toISOString(),
    ...(meta ? { meta } : {}),
  });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
};
export const logger = {
  info: (message: string, meta?: LogMeta) => write("info", message, meta),
  warn: (message: string, meta?: LogMeta) => write("warn", message, meta),
  error: (message: string, meta?: LogMeta) => write("error", message, meta),
};
