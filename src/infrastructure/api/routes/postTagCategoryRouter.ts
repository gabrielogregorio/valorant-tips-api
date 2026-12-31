import { Router } from 'express';
import { userAuth } from '../middlewares/userAuth';
import { AppDependencyInjector } from '../container';

export const postTagCategoryRouter = Router();

const { postTagCategoryController } = AppDependencyInjector;

postTagCategoryRouter.post('/', userAuth, postTagCategoryController.create);
postTagCategoryRouter.get('/', postTagCategoryController.getAll);
