import { createClient } from '@libsql/client';
import path from 'path';

const dbUrl = import.meta.env.TURSO_DATABASE_URL || process.env.TURSO_DATABASE_URL || `file:${path.resolve(process.cwd(), 'data/contacts.db')}`;
const authToken = import.meta.env.TURSO_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN || undefined;

export const db = createClient({
  url: dbUrl,
  authToken: authToken,
});

// Initialize database schema if not present
export async function initDb() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      service TEXT NOT NULL,
      message TEXT NOT NULL
    );
  `);
}

export interface ContactSubmission {
  id?: number;
  created_at: string;
  name: string;
  email: string;
  phone?: string | null;
  service: string;
  message: string;
}
