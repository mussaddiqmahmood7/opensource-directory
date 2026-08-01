import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is not set');
}

// Create postgres client — single shared connection for serverless
const client = postgres(connectionString, { prepare: false });

// Create drizzle instance with schema for relational queries
export const db = drizzle(client, { schema });
