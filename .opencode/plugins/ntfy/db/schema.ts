import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  topic: text('topic').unique().notNull(),
  createdAt: integer('createdAt').notNull(),
  lastActivityAt: integer('lastActivityAt').notNull(),
});

export const notifications = sqliteTable('notifications', {
  id: text('id').primaryKey(),
  sessionId: text('sessionId').notNull(),
  type: text('type').notNull(), // 'session_update' | 'question' | 'permission' | 'error'
  content: text('content').notNull(),
  status: text('status').notNull(), // 'pending' | 'responded' | 'dismissed'
  response: text('response'),
  createdAt: integer('createdAt').notNull(),
  respondedAt: integer('respondedAt'),
});
