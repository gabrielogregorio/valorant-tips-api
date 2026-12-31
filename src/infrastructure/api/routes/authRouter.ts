import { Router } from 'express';
import { useAuthRequestLimiter } from '../middlewares/useIpRequestLimiter';
import { AppDependencyInjector } from '../container';

export const authRouter = Router();

const { authController } = AppDependencyInjector;

authRouter.post('/', useAuthRequestLimiter, authController.auth);
