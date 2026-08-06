import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL environment variable is not set');
}

function getRuntimeConnectionString(value: string) {
  const url = new URL(value);

  // Supabase's shared pooler uses 6543 for transaction mode, which is the
  // appropriate mode for short-lived, autoscaling Vercel functions.
  if (url.hostname.endsWith('.pooler.supabase.com') && url.port === '5432') {
    url.port = '6543';
  }

  return url.toString();
}

// Keep each serverless instance to one client connection. Supavisor handles
// sharing the underlying Postgres connections across function instances.
const client = postgres(getRuntimeConnectionString(connectionString), {
  prepare: false,
  max: 1,
  connect_timeout: 10,
  idle_timeout: 20,
});

// Create drizzle instance with schema for relational queries
export const db = drizzle(client, { schema });
