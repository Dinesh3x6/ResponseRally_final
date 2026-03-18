import { z } from 'zod';

// Validation schema for incoming requests
export const CompareRequestSchema = z.object({
  prompt: z.string().min(10).max(4000),
  providers: z.array(z.string()).min(1).max(6),
  mode: z.enum(['standard', 'judge']).default('standard'),
  config: z
    .object({
      temperature: z.number().min(0).max(2).default(0.7),
      maxTokens: z.number().min(100).max(4096).default(2048),
      topP: z.number().min(0).max(1).default(1.0),
    })
    .optional(),
});

export type CompareRequest = z.infer<typeof CompareRequestSchema>;

// Request with execution metadata
export interface CompareRequestWithMeta extends CompareRequest {
  executionId: string;
  timestamp: Date;
  ipAddress?: string;
}
