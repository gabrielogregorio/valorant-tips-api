import { timingSafeEqual } from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import { SECURITY_CODE } from '../config/envs';
import { errorStates } from '../errors/types';
import { ApiError } from '../errors/ApiError';

const isSameSecret = (received: unknown): boolean => {
  if (typeof received !== 'string') {
    return false;
  }

  const expected = Buffer.from(SECURITY_CODE);
  const actual = Buffer.from(received);

  return actual.length === expected.length && timingSafeEqual(actual, expected);
};

export const userAuthCodeIsCorrect = (req: Request, _res: Response, next: NextFunction) => {
  if (!isSameSecret(req.body?.securityCode)) {
    throw new ApiError(errorStates.TOKEN_IS_INVALID_OR_EXPIRED, 'security code mismatch');
  }

  next();
};
