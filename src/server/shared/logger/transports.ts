import { transportFunctionType } from "react-native-logs";
import { LOG_EVENTS, LogEntry, LogLevel } from "./types";

function extractLogEntry(rawMsg: unknown, fallbackLevel: string, fallbackMsg: string): LogEntry {
  const candidate = Array.isArray(rawMsg) ? rawMsg[0] : rawMsg;
  if (
    candidate &&
    typeof candidate === "object" &&
    "event" in candidate &&
    "message" in candidate &&
    "level" in candidate
  ) {
    return candidate as LogEntry;
  }

  return {
    timestamp: new Date().toISOString(),
    level: (fallbackLevel as LogLevel) || "info",
    event: LOG_EVENTS.HTTP_REQUEST_COMPLETED,
    message: fallbackMsg,
  };
}

/**
 * Production-safe transport that emits one JSON line per log entry via standard console methods.
 * Compatible with Cloudflare Workers / EAS Hosting log aggregation.
 */
export const jsonConsoleTransport: transportFunctionType<object> = (props) => {
  if (!props) {
    return;
  }

  const entry = extractLogEntry(props.rawMsg, props.level.text, props.msg);
  const line = JSON.stringify(entry);

  switch (entry.level) {
    case "error":
      console.error(line);
      break;
    case "warn":
      console.warn(line);
      break;
    default:
      console.log(line);
      break;
  }
};

/**
 * Formats a LogEntry into a concise human-readable line for local development consoleTransport.
 * Preserves the extension string so react-native-logs extensionColors can highlight it.
 */
export function formatPrettyLog(level: string, extension: string | null, msgs: unknown): string {
  const entry = extractLogEntry(msgs, level, "");
  const time = entry.timestamp.slice(11, 23);
  const extSegment = extension ? `${extension} | ` : "";
  const levelSegment = level.toUpperCase().padEnd(5, " ");
  const reqIdSegment = entry.context?.requestId ? ` req=${entry.context.requestId}` : "";
  const userSegment = entry.context?.userId ? ` user=${entry.context.userId}` : "";
  const durationSegment =
    entry.http?.durationMs !== undefined ? ` (${entry.http.durationMs}ms)` : "";
  const dataSegment =
    entry.data && Object.keys(entry.data).length > 0 ? ` ${JSON.stringify(entry.data)}` : "";
  const errorSegment = entry.error
    ? ` err=${entry.error.name}:${entry.error.message}${entry.error.stack ? `\n${entry.error.stack}` : ""}`
    : "";

  return `${time} | ${extSegment}${levelSegment} | [${entry.event}] ${entry.message}${durationSegment}${reqIdSegment}${userSegment}${dataSegment}${errorSegment}`;
}

export interface MemoryTransportHandle {
  entries: LogEntry[];
  transport: transportFunctionType<object>;
  clear: () => void;
}

/**
 * In-memory transport for isolated unit tests without writing to stdout/stderr.
 */
export function createMemoryTransport(initialEntries: LogEntry[] = []): MemoryTransportHandle {
  const entries = initialEntries;

  const transport: transportFunctionType<object> = (props) => {
    if (!props) {
      return;
    }
    entries.push(extractLogEntry(props.rawMsg, props.level.text, props.msg));
  };

  return {
    entries,
    transport,
    clear: () => {
      entries.length = 0;
    },
  };
}
