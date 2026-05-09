import { Redis } from '@upstash/redis';

// Explicit init with fallback for Edge runtime safety
export const redis = new Redis({
  url: process.env.KV_REST_API_URL || '',
  token: process.env.KV_REST_API_TOKEN || ''
});
