import { useLiveQuery } from "dexie-react-hooks";
import { db, type LocalPage, type LocalBlock } from "@/lib/db";
import { v4 as uuidv4 } from 'uuid';

export function usePages() {
  const pages = useLiveQuery(() => 
    db.pages.orderBy('updatedAt').reverse().toArray()
  );
  
  const createPage = async () => {
    const id = uuidv4();
    const now = new Date();
    await db.pages.add({
      id,
      title: "Untitled",
      isFavorite: false,
      createdAt: now,
      updatedAt: now,
      isSynced: false
    });
    return id;
  };

  const updatePage = async (id: string, updates: Partial<LocalPage>) => {
    await db.pages.update(id, {
      ...updates,
      updatedAt: new Date(),
      isSynced: false
    });
  };

  const deletePage = async (id: string) => {
    // Transaction to delete page and its blocks
    await db.transaction('rw', db.pages, db.blocks, db.syncQueue, async () => {
      await db.pages.delete(id);
      await db.blocks.where({ pageId: id }).delete();
      
      // Add to sync queue for backend deletion
      await db.syncQueue.add({
        id: uuidv4(),
        type: 'page',
        action: 'delete',
        itemId: id,
        timestamp: Date.now()
      });
    });
  };

  return { pages, createPage, updatePage, deletePage };
}

export function usePage(id: string) {
  const page = useLiveQuery(() => db.pages.get(id), [id]);
  return page;
}

export function usePageBlocks(pageId: string) {
  // Get blocks sorted by order
  const blocks = useLiveQuery(
    () => db.blocks.where({ pageId }).sortBy('order'),
    [pageId]
  );

  const saveBlocks = async (editorBlocks: any[]) => {
    if (!pageId) return;

    await db.transaction('rw', db.pages, db.blocks, async () => {
      // Clear existing blocks for this page (simplest strategy for MVP)
      // In a real optimized app, we'd diff the changes
      await db.blocks.where({ pageId }).delete();
      
      const newBlocks: LocalBlock[] = editorBlocks.map((block, index) => ({
        id: block.id,
        pageId,
        type: block.type,
        content: block.content,
        props: block.props,
        order: index,
        updatedAt: new Date()
      }));

      await db.blocks.bulkAdd(newBlocks);
      
      // Update page timestamp
      await db.pages.update(pageId, {
        updatedAt: new Date(),
        isSynced: false
      });
    });
  };

  return { blocks, saveBlocks };
}
