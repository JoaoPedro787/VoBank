import {
  logger as rnLogs,
  consoleTransport,
  type LoggerInstance,
  type transportFunctionType,
} from "react-native-logs";
import { redactSensitive, serializeError } from "./redact";
import { formatPrettyLog, jsonConsoleTransport } from "./transports";
import {
  LOG_LEVEL_SEVERITY,
  LOG_LEVELS,
  LogContext,
  LogEntry,
  LogEvent,
  LogFields,
  LogFormat,
  LogLevel,
  Logger,
} from "./types";

export interface CreateLoggerOptions {
  level?: LogLevel;
  format?: LogFormat;
  context?: LogContext;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  transport?: transportFunctionType<any>;
  includeStack?: boolean;
}

export function resolveDefaultLogLevel(): LogLevel {
  const envLevel = process.env.LOG_LEVEL?.trim().toLowerCase() as LogLevel | undefined;
  if (envLevel && LOG_LEVELS.includes(envLevel)) {
    return envLevel;
  }

  const appEnv = process.env.APP_ENV?.trim().toLowerCase();
  return appEnv === "development" ? "debug" : "info";
}

export function resolveDefaultLogFormat(): LogFormat {
  const envFormat = process.env.LOG_FORMAT?.trim().toLowerCase();
  if (envFormat === "json" || envFormat === "pretty") {
    return envFormat;
  }

  const appEnv = process.env.APP_ENV?.trim().toLowerCase();
  return appEnv === "development" ? "pretty" : "json";
}

function compactContext(context: LogContext): LogContext | undefined {
  const cleaned: LogContext = {};
  if (context.feature) cleaned.feature = context.feature;
  if (context.requestId) cleaned.requestId = context.requestId;
  if (context.userId) cleaned.userId = context.userId;
  return Object.keys(cleaned).length > 0 ? cleaned : undefined;
}

class RnLogsLogger implements Logger {
  constructor(
    private readonly rootInstance: LoggerInstance<LogLevel>,
    private readonly context: LogContext = {},
    private readonly includeStack?: boolean,
  ) {}

  debug(event: LogEvent, message: string, fields?: LogFields): void {
    this.write("debug", event, message, fields);
  }

  info(event: LogEvent, message: string, fields?: LogFields): void {
    this.write("info", event, message, fields);
  }

  warn(event: LogEvent, message: string, fields?: LogFields): void {
    this.write("warn", event, message, fields);
  }

  error(event: LogEvent, message: string, fields?: LogFields): void {
    this.write("error", event, message, fields);
  }

  child(context: LogContext): Logger {
    return new RnLogsLogger(this.rootInstance, { ...this.context, ...context }, this.includeStack);
  }

  private write(level: LogLevel, event: LogEvent, message: string, fields?: LogFields): void {
    const activeSeverity = this.rootInstance.getSeverity() as LogLevel;
    if (LOG_LEVEL_SEVERITY[level] < (LOG_LEVEL_SEVERITY[activeSeverity] ?? 0)) {
      return;
    }

    const cleanedContext = compactContext(this.context);
    const redactedData = fields?.data
      ? (redactSensitive(fields.data) as Record<string, unknown>)
      : undefined;

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      event,
      message,
      ...(cleanedContext ? { context: cleanedContext } : {}),
      ...(fields?.http ? { http: fields.http } : {}),
      ...(fields?.error !== undefined
        ? { error: serializeError(fields.error, this.includeStack) }
        : {}),
      ...(redactedData ? { data: redactedData } : {}),
    };

    // react-native-logs forbids calling extend() on an already-extended logger,
    // so we always resolve feature extensions from the root instance.
    const target = cleanedContext?.feature
      ? this.rootInstance.extend(cleanedContext.feature)
      : this.rootInstance;

    target[level](entry);
  }
}

/**
 * Creates a configured Logger backed by react-native-logs.
 */
export function createLogger(options: CreateLoggerOptions = {}): Logger {
  const level = options.level ?? resolveDefaultLogLevel();
  const format = options.format ?? resolveDefaultLogFormat();
  const usePrettyConsole = !options.transport && format === "pretty";

  const rootInstance = usePrettyConsole
    ? rnLogs.createLogger<typeof consoleTransport, LogLevel>({
        levels: LOG_LEVEL_SEVERITY,
        severity: level,
        transport: consoleTransport,
        transportOptions: {
          colors: {
            debug: "grey",
            info: "cyanBright",
            warn: "yellowBright",
            error: "redBright",
          },
          extensionColors: {
            auth: "magenta",
            "credit-cards": "blue",
            people: "green",
            purchases: "cyan",
            dashboard: "yellow",
            docs: "grey",
            db: "red",
            http: "white",
          },
        },
        async: false,
        printDate: false,
        printLevel: false,
        formatFunc: formatPrettyLog,
      })
    : rnLogs.createLogger<transportFunctionType<object>, LogLevel>({
        levels: LOG_LEVEL_SEVERITY,
        severity: level,
        transport: options.transport ?? jsonConsoleTransport,
        async: false,
        printDate: false,
        printLevel: false,
        formatFunc: null,
      });

  return new RnLogsLogger(rootInstance, options.context ?? {}, options.includeStack);
}
