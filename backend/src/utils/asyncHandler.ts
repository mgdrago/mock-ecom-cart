import type { RequestHandler } from 'express';

export const asyncHandler =
  <P = unknown, Res = unknown, ReqBody = unknown, ReqQuery = unknown>(
    handler: RequestHandler<P, Res, ReqBody, ReqQuery>,
  ): RequestHandler<P, Res, ReqBody, ReqQuery> =>
  (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
