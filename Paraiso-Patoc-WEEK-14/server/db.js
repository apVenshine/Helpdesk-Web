import pg from "pg";
import "dotenv/config";

// Send DATE and TIMESTAMP back as plain text ("2026-03-15"), so the browser never shifts them by timezone.
pg.types.setTypeParser(1082, (value) => value); // DATE
pg.types.setTypeParser(1114, (value) => value); // TIMESTAMP

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // Supabase requires an encrypted connection
  max: 3, // keep it small on serverless
});
