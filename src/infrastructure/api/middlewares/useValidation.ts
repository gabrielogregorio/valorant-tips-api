import { z } from 'zod';
import { Request } from 'express';
import { errorStates } from '../errors/types';
import { ApiError } from '../errors/ApiError';

export const useValidation = <T extends z.ZodType>(req: Request, schema: T): z.infer<typeof schema> => {
  const validate = schema.safeParse({ body: req.body, params: req.params, query: req.query, data: req.data });

  if (validate?.error) {
    throw new ApiError(errorStates.PAYLOAD_IS_INVALID, validate.error.issues);
  }

  return validate.data;
};
