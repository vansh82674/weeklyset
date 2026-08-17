import type { Config } from 'drizzle-kit';
import * as dotenv from 'dotenv';

// Load our local environment variables so Drizzle can access the database URL
dotenv.config({ path: '.env.local' });

export default {
    schema: './src/db/schema.ts',
    out: './drizzle', // Where migration files will be saved
    dialect: 'postgresql',
    dbCredentials: {
        url: process.env.NEXT_PUBLIC_DATABASE_URL!,
    },
} satisfies Config;
