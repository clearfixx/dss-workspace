import { z } from 'zod';

const schema = z.object({
  DATABASE_URL: z.url().refine((value) => /^postgres(?:ql)?:\/\//.test(value), 'PostgreSQL URL required'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  HOST: z.string().min(1).default('127.0.0.1'),
});

export function validateEnvironment(values: Record<string, unknown>) {
  const result = schema.safeParse(values);
  if (!result.success) {
    throw new Error('Invalid environment: ' + result.error.issues.map((issue) => issue.path.join('.')).join(', '));
  }
  return result.data;
}
