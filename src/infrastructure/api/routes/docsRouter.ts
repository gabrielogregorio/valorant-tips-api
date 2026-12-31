import { OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { serve, setup } from 'swagger-ui-express';
import { Router } from 'express';
import { registry } from '../docs/registry';
import { API_VERSION } from '../config/envs';

import './mapsRouter.docs';
import './agentsRouter.docs';
import './authRouter.docs';
import './baseRouter.docs';
import './codeRouter.docs';
import './dashboardRouter.docs';
import './postRouter.docs';
import './postTagCategoryRouter.docs';
import './postTagsRouter.docs';
import './suggestionRouter.docs';
import './userRouter.docs';
import './viewsRouter.docs';

registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
});

// Gerado uma vez no boot: o registro não muda em tempo de execução.
const openApiDocument = new OpenApiGeneratorV3(registry.definitions).generateDocument({
  openapi: '3.0.0',
  info: {
    version: API_VERSION,
    title: 'Valorant Tips API',
    description: 'API de dicas de utilitários do Valorant',
  },
});

export const docsRouter = Router();

docsRouter.get('/openapi.json', (_req, res) => {
  res.json(openApiDocument);
});
docsRouter.use('/', serve, setup(openApiDocument));
