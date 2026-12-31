import { NextFunction, Request, Response } from 'express';
import { asyncLocalStorage, StoreModelType } from '@/infrastructure/api/container/globalState';
import { AppDependencyInjector } from '@/infrastructure/api/container';
import { JWT_SECRET } from '../config/envs';
import { errorStates } from '../errors/types';
import { ApiError } from '../errors/ApiError';

const BEARER_PREFIX = /^Bearer\s+/i;

const extractToken = (authorization: string | undefined): string =>
  authorization?.replace(BEARER_PREFIX, '').trim() ?? '';

export const userAuth = async (req: Request, _res: Response, next: NextFunction) => {
  const token = extractToken(req.headers.authorization);
  if (!token) {
    throw new ApiError(errorStates.TOKEN_IS_INVALID_OR_EXPIRED, 'missing token');
  }

  const result = await AppDependencyInjector.handleAuthToken.verify(token, JWT_SECRET);
  if (result.errors !== null) {
    throw new ApiError(errorStates.TOKEN_IS_INVALID_OR_EXPIRED, result.errors);
  }

  req.data = { userId: result.data.userId, file: '' };

  const oldStore = asyncLocalStorage.getStore() ?? ({ traceId: '', userId: '' } satisfies StoreModelType);
  asyncLocalStorage.run({ ...oldStore, userId: result.data.userId }, next);
};
