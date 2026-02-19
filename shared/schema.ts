import { pgTable, text, timestamp, integer, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Pages table
export const pages = pgTable("pages", {
  id: text("id").primaryKey(), // We use UUID strings (often generated client-side for offline apps)
  title: text("title").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  isFavorite: boolean("is_favorite").default(false),
});

// Blocks table - structured as requested
export const blocks = pgTable("blocks", {
  id: text("id").primaryKey(),
  pageId: text("page_id").notNull().references(() => pages.id, { onDelete: 'cascade' }),
  type: text("type").notNull(), // paragraph, heading, etc.
  content: jsonb("content").notNull(), // flexible content structure
  order: integer("order").notNull(), // for ordering blocks within a page
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Relations
export const pagesRelations = relations(pages, ({ many }) => ({
  blocks: many(blocks),
}));

export const blocksRelations = relations(blocks, ({ one }) => ({
  page: one(pages, {
    fields: [blocks.pageId],
    references: [pages.id],
  }),
}));

// Schemas
export const insertPageSchema = createInsertSchema(pages);
export const insertBlockSchema = createInsertSchema(blocks);

// Types
export type Page = typeof pages.$inferSelect;
export type InsertPage = z.infer<typeof insertPageSchema>;
export type Block = typeof blocks.$inferSelect;
export type InsertBlock = z.infer<typeof insertBlockSchema>;

// API Types
export type CreatePageRequest = InsertPage;
export type UpdatePageRequest = Partial<InsertPage>;
export type SyncRequest = {
  pages: InsertPage[];
  blocks: InsertBlock[];
  deletedPageIds: string[];
  deletedBlockIds: string[];
  lastSyncTimestamp: number;
};
