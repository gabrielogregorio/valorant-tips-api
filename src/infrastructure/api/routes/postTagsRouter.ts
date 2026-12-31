import { Router } from 'express';
import { userAuth } from '../middlewares/userAuth';
import { AppDependencyInjector } from '../container';

export const postTagsRouter = Router();

const { postTagsController } = AppDependencyInjector;

postTagsRouter.post('/', userAuth, postTagsController.create);
postTagsRouter.get('/', postTagsController.getAll);
