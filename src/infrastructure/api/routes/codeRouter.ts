import { Router } from 'express';
import { useAuthRequestLimiter } from '../middlewares/useIpRequestLimiter';

import { userAuthCodeIsCorrect } from '@/infrastructure/api/middlewares/userCodeIsCorrect';
import { AppDependencyInjector } from '../container';

const { codeController } = AppDependencyInjector;

export const codeRouter = Router();

codeRouter.post('/', useAuthRequestLimiter, userAuthCodeIsCorrect, codeController.generate);
