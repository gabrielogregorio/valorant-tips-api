import { NextFunction, Request, Response } from 'express';
import { Log } from '../logs';

// Remove chaves com operadores do Mongo ("$gt", "a.b") de body, params e query.
// Muta os objetos no lugar porque no Express 5 req.query é somente leitura.
const isForbiddenKey = (key: string) => key.startsWith('$') || key.includes('.');

const sanitizeInPlace = (value: unknown): boolean => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  let changed = false;
  const target = value as Record<string, unknown>;

  Object.keys(target).forEach((key) => {
    if (isForbiddenKey(key)) {
      delete target[key];
      changed = true;
      return;
    }

    changed = sanitizeInPlace(target[key]) || changed;
  });

  return changed;
};

export const useSanitizeMongo = (req: Request, _res: Response, next: NextFunction) => {
  const changed = [req.body, req.params, req.query].map((part) => sanitizeInPlace(part)).some(Boolean);

  if (changed) {
    Log.warning(`useSanitizeMongo: ${req.method} ${req.path} from ${req.ip} had forbidden keys removed`);
  }

  next();
};
