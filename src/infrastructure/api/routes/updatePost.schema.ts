import { z } from 'zod';
import { schemaPostBody } from './createPost.schema';

export const schemaUpdatePosts = z.object({
  body: schemaPostBody,
  params: z.object({
    id: z.string().min(1),
  }),
});
