import { z } from 'zod';
import { jsonField } from './multipartJson.schema';

const ids = jsonField(z.array(z.string().min(1)).max(50)).default([]);

export const schemaPostStep = z.object({
  id: z.string().optional(),
  description: z.string().trim().min(1).max(2000),
  imageUrl: z.string().optional(),
  // Nome do campo multipart que traz a imagem nova deste passo.
  imageField: z.string().optional(),
});

export const schemaPostBody = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().trim().max(5000).default(''),
  agentIds: ids,
  tagIds: ids,
  mapIds: ids,
  steps: jsonField(z.array(schemaPostStep).min(1).max(20)),
});

export const schemaCreatePost = z.object({
  body: schemaPostBody,
});
