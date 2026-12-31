import { NextFunction, Request, Response } from 'express';
import { MulterError } from 'multer';
import { i18nTranslate } from '@/infrastructure/config/i18nTranslate';
import { DomainError } from '@/domain/errors';
import { ValidationError } from '@/infrastructure/contexts/validationError';
import { AppError } from '@/application/errors/AppError';
import { CodeErrors } from '@/application/errors/types';
import { Log } from '../logs';
import { ApiError } from '../errors/ApiError';
import { UploadFormatError } from './uploadImageMiddleware';

// Todo erro sai no mesmo envelope: { error: CODIGO, message: texto }.
type ErrorBody = { error: string; message: string; details?: unknown };

const appErrorStatus: Record<CodeErrors, number> = {
  USERNAME_ALREADY_EXISTS: 409,
  POST_NOT_EXISTS: 404,
  NO_CAN_DELETE_POST_ANOTHER_USER: 403,
  INVALID_PASSWORD: 401,
  INVALID_CREDENTIALS: 401,
  CODE_NOT_FOUND: 404,
  USER_NOT_FOUND: 404,
  USER_ID_NOT_FOUND: 404,
  SUGGESTION_NOT_FOUND: 404,
  INTERNAL_ERROR: 500,
};

function getLocationError(error: Error): string {
  return error.stack?.split('\n')[1]?.trim().replace('at ', '') ?? '';
}

const send = (res: Response, status: number, body: ErrorBody) => {
  res.status(status).json(body);
};

// O Express só reconhece o handler de erro pela aridade 4: "_next" precisa existir.
export const useHandleErrors = (error: unknown, req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof ApiError) {
    Log.warning(`ApiError: ${error.error.code} ${error.error.name}`, {
      context: error.context,
      file: getLocationError(error),
    });
    send(res, error.error.code, { error: error.error.name, message: error.error.message });
    return;
  }

  if (error instanceof AppError) {
    const language = req.headers['accept-language'] ?? 'en';
    const message = i18nTranslate.translate(language, error.code, error.context);
    const status = appErrorStatus[error.code] ?? 500;

    Log.warning(`AppError: ${error.code}`, { ...error.context, file: getLocationError(error) });
    send(res, status, { error: error.code, message });
    return;
  }

  if (error instanceof DomainError) {
    Log.warning(`DomainError: ${error.message}`, { ...error.details, shortStack: error.shortStack });
    send(res, error.type === 'NotFound' ? 404 : 400, { error: error.type, message: error.message });
    return;
  }

  if (error instanceof ValidationError) {
    Log.warning(`ValidationError: ${error.message}`, { context: error.errors, file: getLocationError(error) });
    send(res, 422, { error: 'INVALID_STATE', message: error.message });
    return;
  }

  if (error instanceof UploadFormatError) {
    send(res, 415, { error: 'UNSUPPORTED_MEDIA_TYPE', message: error.message });
    return;
  }

  if (error instanceof MulterError) {
    send(res, 400, { error: error.code, message: error.message });
    return;
  }

  if (error instanceof Error) {
    Log.error(`Error: ${error.name} ${error.message}`, { file: getLocationError(error) });
  } else {
    Log.error('Internal Unknown Server Error', { error: String(error) });
  }

  send(res, 500, { error: 'INTERNAL_ERROR', message: 'Internal Error' });
};
