import type { Config } from 'drizzle-kit';

const url = process.env.DATABASE_URL || 'file:./local.db';
const isRemote = url.startsWith('libsql://') || url.startsWith('http://') || url.startsWith('https://');

// Local: dialect 'sqlite', no auth token.
// Turso/remote libsql: dialect 'turso', auth token required.
// Without this branch, drizzle-kit sends no auth header on remote URLs and
// the server returns 401.
export default (
  isRemote
    ? {
        schema: './src/lib/db/schema.ts',
        out: './drizzle',
        dialect: 'turso',
        dbCredentials: {
          url,
          authToken: process.env.DATABASE_AUTH_TOKEN,
        },
      }
    : {
        schema: './src/lib/db/schema.ts',
        out: './drizzle',
        dialect: 'sqlite',
        dbCredentials: { url },
      }
) satisfies Config;
