import { rateLimit } from 'express-rate-limit';
import { NODE_ENV } from '../config/envs';
import { errorStates } from '../errors/types';

const ONE_MINUTE_IN_MS = 60_000;
const isTest = NODE_ENV === 'test';

const tooManyRequests = {
  error: errorStates.TOO_MANY_REQUESTS.name,
  message: 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.',
};

export const useIpRequestLimiter = rateLimit({
  windowMs: 5 * ONE_MINUTE_IN_MS,
  limit: 1000,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => isTest,
  message: tooManyRequests,
});

// Login e geração de código: limite apertado contra força bruta.
export const useAuthRequestLimiter = rateLimit({
  windowMs: 15 * ONE_MINUTE_IN_MS,
  limit: 10,
  // Só tentativa que falha conta: quem acerta a senha não se bloqueia.
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => isTest,
  message: tooManyRequests,
});
