import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

const DB_PATH = ".opencode/ntfy-plugin.db";

const sqlite = new Database(DB_PATH);
export const db = drizzle(sqlite, { schema });

export function initDb() {
  // Enable WAL mode for performance
  sqlite.run("PRAGMA journal_mode = WAL");
  
  // Create tables if not exist (direct schema approach as requested)
  sqlite.run(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      topic TEXT UNIQUE NOT NULL,
      createdAt INTEGER NOT NULL,
      lastActivityAt INTEGER NOT NULL
    );
  `);
  
  sqlite.run(`
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      sessionId TEXT NOT NULL,
      type TEXT NOT NULL,
      content TEXT NOT NULL,
      status TEXT NOT NULL,
      response TEXT,
      createdAt INTEGER NOT NULL,
      respondedAt INTEGER
    );
  `);
}

export function insertNotification(data: {
  id: string;
  sessionId: string;
  type: string;
  content: string;
  status: string;
  createdAt: number;
}) {
  db.insert(schema.notifications).values(data).run();
}

export function updateNotificationResponse(id: string, response: string) {
  db.update(schema.notifications)
    .set({
      response,
      status: 'responded',
      respondedAt: Math.floor(Date.now() / 1000),
    })
    .where(eq(schema.notifications.id, id))
    .run();
}

export function getNotificationById(id: string) {
  return db.query.notifications.findFirst({
    where: eq(schema.notifications.id, id),
  });
}

export function getSessionByTopic(topic: string) {
  return db.query.sessions.findFirst({
    where: eq(schema.sessions.topic, topic),
  });
}

export function upsertSession(sessionId: string, topic: string) {
  const now = Math.floor(Date.now() / 1000);
  db.insert(schema.sessions)
    .values({
      id: sessionId,
      topic,
      createdAt: now,
      lastActivityAt: now,
    })
    .onConflictDoUpdate({
      target: schema.sessions.id,
      set: { lastActivityAt: now },
    })
    .run();
}
