import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '@/db/schema';
import * as relations from '@/db/relations';

const connectionString = process.env.DATABASE_URL!;

const globalForDb = globalThis as unknown as { _pg: postgres.Sql | undefined };
const client = globalForDb._pg ?? postgres(connectionString, { prepare: false });
if (process.env.NODE_ENV !== 'production') globalForDb._pg = client;

export const db = drizzle(client, { schema: { ...schema, ...relations } });
