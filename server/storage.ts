import { db } from "./db";
import {
  pages,
  blocks,
  type Page,
  type InsertPage,
  type Block,
  type InsertBlock,
} from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Pages
  getPages(): Promise<Page[]>;
  getPage(id: string): Promise<Page | undefined>;
  createPage(page: InsertPage): Promise<Page>;
  updatePage(id: string, updates: Partial<InsertPage>): Promise<Page | undefined>;
  deletePage(id: string): Promise<void>;

  // Blocks
  getBlocks(pageId: string): Promise<Block[]>;
  replaceBlocks(pageId: string, newBlocks: InsertBlock[]): Promise<void>;
  
  // Sync placeholder
  syncData(data: any): Promise<{ syncedAt: number }>;
}

export class DatabaseStorage implements IStorage {
  // Pages
  async getPages(): Promise<Page[]> {
    return await db.select().from(pages).orderBy(desc(pages.createdAt));
  }

  async getPage(id: string): Promise<Page | undefined> {
    const [page] = await db.select().from(pages).where(eq(pages.id, id));
    return page;
  }

  async createPage(page: InsertPage): Promise<Page> {
    const [newPage] = await db.insert(pages).values(page).returning();
    return newPage;
  }

  async updatePage(id: string, updates: Partial<InsertPage>): Promise<Page | undefined> {
    const [updatedPage] = await db
      .update(pages)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(pages.id, id))
      .returning();
    return updatedPage;
  }

  async deletePage(id: string): Promise<void> {
    await db.delete(pages).where(eq(pages.id, id));
  }

  // Blocks
  async getBlocks(pageId: string): Promise<Block[]> {
    return await db
      .select()
      .from(blocks)
      .where(eq(blocks.pageId, pageId))
      .orderBy(blocks.order);
  }

  async replaceBlocks(pageId: string, newBlocks: InsertBlock[]): Promise<void> {
    await db.transaction(async (tx) => {
      // Delete existing blocks for the page
      await tx.delete(blocks).where(eq(blocks.pageId, pageId));
      
      // Insert new blocks if any
      if (newBlocks.length > 0) {
        await tx.insert(blocks).values(newBlocks);
      }
    });
  }

  async syncData(data: any): Promise<{ syncedAt: number }> {
    // This is a simplified sync implementation
    // In a real app, you'd handle conflicts, diffs, etc.
    // For now, we just accept the push and update timestamps
    
    await db.transaction(async (tx) => {
        if (data.changes.pages && data.changes.pages.length > 0) {
            for (const page of data.changes.pages) {
                await tx.insert(pages).values(page).onConflictDoUpdate({
                    target: pages.id,
                    set: page
                });
            }
        }
        
        // Handle other sync logic...
    });

    return { syncedAt: Date.now() };
  }
}

export const storage = new DatabaseStorage();
