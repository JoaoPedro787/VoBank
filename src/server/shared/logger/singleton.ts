import { createLogger } from "./rn-logs-logger";
import { Logger } from "./types";

/**
 * Global server-side Logger singleton.
 * Configured via LOG_LEVEL (debug|info|warn|error), LOG_FORMAT (json|pretty), and APP_ENV.
 */
export const logger: Logger = createLogger();
