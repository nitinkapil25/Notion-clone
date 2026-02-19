import Dexie, { type Table } from 'dexie';

// Define the DB structure
// Matches schema.ts structure but adapted for Dexie
export interface LocalPage {
  id: string;
  title: string;
  isFavorite: boolean;
  createdAt: Date;
  updatedAt: Date;
  isSynced: boolean; // Tracking sync status
}

export interface LocalBlock {
  id: string;
  pageId: string;
  type: string;
  content: any; // BlockNote content
  props: any;   // BlockNote props
  order: number; // Index in the list
  updatedAt: Date;
}

// Tracking deleted items for sync
export interface SyncQueue {
  id: string;
  type: 'page' | 'block';
  action: 'delete';
  itemId: string;
  timestamp: number;
}

export class NotesDatabase extends Dexie {
  pages!: Table<LocalPage>;
  blocks!: Table<LocalBlock>;
  syncQueue!: Table<SyncQueue>;

  constructor() {
    super('NotesAppDB');
    this.version(1).stores({
      pages: 'id, title, isFavorite, updatedAt',
      blocks: 'id, pageId, [pageId+order]', // Compound index for fetching blocks by page in order
      syncQueue: 'id, type, action, timestamp'
    });
  }
}

export const db = new NotesDatabase();
