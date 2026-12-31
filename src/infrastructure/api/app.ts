import express from 'express';
import helmet from 'helmet';
import { router } from './routes';
import { useAddTraceId } from './middlewares/useAddTraceId';
import { useCors } from './middlewares/useCors';
import { useLogger } from './middlewares/logger';
import { useSanitizeMongo } from './middlewares/useSanitizeMongo';
import { useIpRequestLimiter } from './middlewares/useIpRequestLimiter';
import { useHandleErrors } from './middlewares/useHandleErrors';

const app = express();
app.disable('x-powered-by');
// Atrás do proxy do Render: necessário pro rate limit enxergar o IP real.
app.set('trust proxy', 1);

app.use(useAddTraceId);
app.use(useCors());
app.use(useLogger);
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(useIpRequestLimiter);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));
app.use(useSanitizeMongo);

app.use(router);

app.use(useHandleErrors);

export { app };
