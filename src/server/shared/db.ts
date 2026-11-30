import { neon, neonConfig, Pool } from "@neondatabase/serverless";
import { sql } from "drizzle-orm";
import { drizzle as drizzleNeonHttp } from "drizzle-orm/neon-http";
import { drizzle as drizzleNeonServerless } from "drizzle-orm/neon-serverless";
import { drizzle as drizzlePostgres, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import * as dotenv from "dotenv";
import postgres from "postgres";
import * as schema from "./schema";
import { logger } from "./logger/singleton";
import { LOG_EVENTS } from "./logger/types";

const dbLogger = logger.child({ feature: "db" });

// TODO: Verificar essa parte do DB, não dei tanta atenção e deixei a IA fazer de ponta a ponta

dotenv.config();

type DbInstance = PostgresJsDatabase<typeof schema>;

function createDb(): DbInstance | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    return null;
  }

  const isDev = process.env.APP_ENV?.trim().toLowerCase() === "development";
  const isLocalDb = /localhost|127\.0\.0\.1|@db[:/]/.test(connectionString);

  if (isDev && isLocalDb) {
    const pgClient = postgres(connectionString, {
      max: 10,
      idle_timeout: 20,
      connect_timeout: 10,
    });
    return drizzlePostgres(pgClient, { schema });
  }

  if (typeof WebSocket !== "undefined") {
    neonConfig.webSocketConstructor = WebSocket;
  }

  const sqlClient = neon(connectionString);
  const neonClient = Object.assign(
    (...args: Parameters<typeof sqlClient.query>) => sqlClient.query(...args),
    sqlClient,
  ) as unknown as ReturnType<typeof neon>;

  const httpDb = drizzleNeonHttp(neonClient, { schema });

  return new Proxy(httpDb as unknown as DbInstance, {
    get(target, prop, receiver) {
      if (prop === "transaction") {
        return async (
          fn: Parameters<DbInstance["transaction"]>[0],
          config?: Parameters<DbInstance["transaction"]>[1],
        ) => {
          const pool = new Pool({ connectionString });
          try {
            const serverlessDb = drizzleNeonServerless(pool, {
              schema,
            }) as unknown as DbInstance;
            return await serverlessDb.transaction(fn, config);
          } finally {
            await pool.end();
          }
        };
      }
      return Reflect.get(target, prop, receiver);
    },
  });
}

let instance: DbInstance | null = null;

function getDb(): DbInstance | null {
  if (!instance) {
    instance = createDb();
  }
  return instance;
}

export const db: DbInstance = new Proxy({} as DbInstance, {
  get(_target, prop, receiver) {
    const resolved = getDb();
    if (!resolved) {
      throw new Error(
        `DATABASE_URL environment variable is not defined. Cannot access db.${String(prop)}`,
      );
    }
    return Reflect.get(resolved, prop, receiver);
  },
});

export async function testConnection(): Promise<boolean> {
  const resolved = getDb();
  if (!resolved) {
    return false;
  }
  try {
    await resolved.execute(sql`SELECT 1 as connected`);
    return true;
  } catch (error) {
    dbLogger.error(LOG_EVENTS.DB_CONNECTION_FAILED, "Database connection error", { error });
    return false;
  }
}
