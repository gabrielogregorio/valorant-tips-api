import { Router } from 'express';
import { userAuth } from '../middlewares/userAuth';
import { AppDependencyInjector } from '../container';
import { uploadImageMiddleware } from '../middlewares/uploadImageMiddleware';

export const mapsRouter = Router();

const { mapsController } = AppDependencyInjector;

mapsRouter.post('/', userAuth, uploadImageMiddleware.single('image'), mapsController.create);
mapsRouter.put('/:id', userAuth, uploadImageMiddleware.single('image'), mapsController.update);
mapsRouter.get('/', mapsController.getAll);
