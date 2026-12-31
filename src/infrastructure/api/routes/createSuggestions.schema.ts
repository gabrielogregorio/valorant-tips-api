import { z } from 'zod';

export const schemaCreateSuggestion = z.object({
  body: z.object({
    postId: z.string().min(1),
    email: z.email().max(200),
    description: z.string().trim().min(1).max(2000),
  }),
});
