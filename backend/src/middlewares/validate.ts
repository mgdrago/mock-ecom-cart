import type { RequestHandler } from 'express';
import type { AnyZodObject } from 'zod';

export const validate =
  (schema: AnyZodObject, parseTarget: 'body' | 'query' | 'params' = 'body'): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req[parseTarget]);
    if (!result.success) {
      return next(result.error);
    }
    req[parseTarget] = result.data;
    return next();
  };
