import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

// We use the Supabase connection string from our environment variables
const connectionString = process.env.NEXT_PUBLIC_SUPABASE_URL!;

// Drizzle requires a direct connection string to Postgres, 
// which Supabase provides. But since NEXT_PUBLIC_SUPABASE_URL is the REST API URL, 
// we actually need the Postgres Connection String. Let's make sure we have it!
// (We will add NEXT_PUBLIC_DATABASE_URL to our .env.local in a moment)

const client = postgres(process.env.NEXT_PUBLIC_DATABASE_URL!, { prepare: false });
export const db = drizzle(client, { schema });
