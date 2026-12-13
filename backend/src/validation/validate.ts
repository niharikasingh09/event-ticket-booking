import type { z } from 'zod';
import { badRequest } from '../errors';

/** Parses `data` with a zod schema, turning failures into a 400 with field-level details. */
export function parse<S extends z.ZodType>(schema: S, data: unknown): z.output<S> {
  const result = schema.safeParse(data);
  if (result.success) return result.data;

  throw badRequest(
    'VALIDATION_ERROR',
    'The request contains invalid data',
    result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    })),
  );
}
