import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { InsertBlock } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Pages
  app.get(api.pages.list.path, async (req, res) => {
    const pages = await storage.getPages();
    res.json(pages);
  });

  app.get(api.pages.get.path, async (req, res) => {
    const page = await storage.getPage(req.params.id);
    if (!page) {
      return res.status(404).json({ message: 'Page not found' });
    }
    res.json(page);
  });

  app.post(api.pages.create.path, async (req, res) => {
    try {
      const input = api.pages.create.input.parse(req.body);
      const page = await storage.createPage(input);
      res.status(201).json(page);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.pages.update.path, async (req, res) => {
    try {
      const input = api.pages.update.input.parse(req.body);
      const page = await storage.updatePage(req.params.id, input);
      if (!page) {
        return res.status(404).json({ message: 'Page not found' });
      }
      res.json(page);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.pages.delete.path, async (req, res) => {
    await storage.deletePage(req.params.id);
    res.status(204).send();
  });

  // Blocks
  app.get(api.blocks.listByPage.path, async (req, res) => {
    const blocks = await storage.getBlocks(req.params.pageId);
    res.json(blocks);
  });

  app.post(api.blocks.updateBatch.path, async (req, res) => {
    // This is a simplified endpoint. 
    // In a real app, we'd handle upserts more carefully or via sync.
    // Here we'll just check if we have upserts and use them to replace for a page
    // assuming all blocks belong to the same page for this simple MVP endpoint
    
    try {
        const input = api.blocks.updateBatch.input.parse(req.body);
        
        // Group by pageID if needed, but for now let's assume one page
        if (input.upsert.length > 0) {
            const pageId = input.upsert[0].pageId;
            await storage.replaceBlocks(pageId, input.upsert as InsertBlock[]);
        }
        
        res.json({ success: true });
    } catch (err) {
        res.status(400).json({ message: "Invalid batch update" });
    }
  });
  
  // Sync
  app.post(api.sync.push.path, async (req, res) => {
    const result = await storage.syncData(req.body);
    res.json(result);
  });

  // Seed Data
  const existingPages = await storage.getPages();
  if (existingPages.length === 0) {
    console.log("Seeding database...");
    const pageId = "seed-page-1";
    await storage.createPage({
      id: pageId,
      title: "Welcome to your new Notes App",
      isFavorite: true,
    });
    
    await storage.replaceBlocks(pageId, [
      {
        id: "block-1",
        pageId: pageId,
        type: "heading",
        content: [{ type: "text", text: "Getting Started", styles: { bold: true } }],
        order: 0,
      },
      {
        id: "block-2",
        pageId: pageId,
        type: "paragraph",
        content: [{ type: "text", text: "This is a block-based editor. Try typing '/' to see available blocks.", styles: {} }],
        order: 1,
      },
      {
        id: "block-3",
        pageId: pageId,
        type: "bulletListItem",
        content: [{ type: "text", text: "Works offline", styles: {} }],
        order: 2,
      },
      {
        id: "block-4",
        pageId: pageId,
        type: "bulletListItem",
        content: [{ type: "text", text: "Syncs to server (soon)", styles: {} }],
        order: 3,
      }
    ]);
    console.log("Database seeded!");
  }

  return httpServer;
}
