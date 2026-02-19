import { z } from 'zod';
import { insertPageSchema, insertBlockSchema, pages, blocks } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  pages: {
    list: {
      method: 'GET' as const,
      path: '/api/pages' as const,
      responses: {
        200: z.array(z.custom<typeof pages.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/pages/:id' as const,
      responses: {
        200: z.custom<typeof pages.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/pages' as const,
      input: insertPageSchema,
      responses: {
        201: z.custom<typeof pages.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/pages/:id' as const,
      input: insertPageSchema.partial(),
      responses: {
        200: z.custom<typeof pages.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/pages/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  blocks: {
    listByPage: {
      method: 'GET' as const,
      path: '/api/pages/:pageId/blocks' as const,
      responses: {
        200: z.array(z.custom<typeof blocks.$inferSelect>()),
      },
    },
    updateBatch: {
      method: 'POST' as const,
      path: '/api/blocks/batch' as const,
      input: z.object({
        upsert: z.array(insertBlockSchema),
        delete: z.array(z.string()),
      }),
      responses: {
        200: z.object({ success: z.boolean() }),
      },
    },
  },
  sync: {
    push: {
      method: 'POST' as const,
      path: '/api/sync/push' as const,
      input: z.object({
        changes: z.object({
            pages: z.array(insertPageSchema).optional(),
            blocks: z.array(insertBlockSchema).optional(),
            deletedPageIds: z.array(z.string()).optional(),
            deletedBlockIds: z.array(z.string()).optional(),
        }),
        lastSyncTimestamp: z.number().optional()
      }),
      responses: {
        200: z.object({
            syncedAt: z.number(),
            conflicts: z.array(z.any()).optional()
        }),
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type PageResponse = z.infer<typeof api.pages.get.responses[200]>;
export type BlockResponse = z.infer<typeof api.blocks.listByPage.responses[200]>[number];
