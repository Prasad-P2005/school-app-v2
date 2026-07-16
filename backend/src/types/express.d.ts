import type { AuthUser } from './auth.js';

declare global {
  namespace Express {
    interface Request {
      id: string;
      user?: AuthUser;
      /**
       * Zod-validated query params, populated by `validateRequest`. Express 5
       * makes `req.query` getter-only, so validated data is stored here instead
       * of being written back onto `req.query`.
       */
      validatedQuery?: unknown;
      /** Zod-validated route params, populated by `validateRequest`. */
      validatedParams?: unknown;
    }
  }
}

export {};
