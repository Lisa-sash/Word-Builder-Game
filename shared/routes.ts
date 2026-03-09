import { z } from 'zod';
import { insertPlayerSchema, buyLetterSchema, discoverWordSchema, players } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  badRequest: z.object({
    message: z.string(),
  }),
};

export const api = {
  players: {
    createOrGet: {
      method: 'POST' as const,
      path: '/api/players' as const,
      input: insertPlayerSchema,
      responses: {
        200: z.custom<typeof players.$inferSelect>(),
        201: z.custom<typeof players.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/players/:name' as const,
      responses: {
        200: z.custom<typeof players.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    buyLetter: {
      method: 'POST' as const,
      path: '/api/players/:name/buy-letter' as const,
      input: buyLetterSchema,
      responses: {
        200: z.custom<typeof players.$inferSelect>(),
        400: errorSchemas.badRequest,
        404: errorSchemas.notFound,
      },
    },
    discoverWord: {
      method: 'POST' as const,
      path: '/api/players/:name/discover-word' as const,
      input: discoverWordSchema,
      responses: {
        200: z.custom<typeof players.$inferSelect>(),
        400: errorSchemas.badRequest,
        404: errorSchemas.notFound,
      },
    },
  },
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
