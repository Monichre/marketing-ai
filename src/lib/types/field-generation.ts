import { z } from 'zod';

export const FieldSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  type: z.enum(['string','number','boolean','array']),
  example: z.any().optional(),
});

export const FieldGenerationResponse = z.object({
  fields: z.array(FieldSchema),
});

export type FieldGenerationResponse = z.infer<typeof FieldGenerationResponse>;