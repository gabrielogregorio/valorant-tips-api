import cors from 'cors';
import { CORS_ORIGINS } from '../config/envs';

// O header Origin nunca termina com barra: as origens precisam vir sem ela.
const defaultOrigins = ['https://valorant-tips.vercel.app', 'http://localhost:3000', 'http://127.0.0.1:3000'];

export const useCors = () =>
  cors({
    origin: CORS_ORIGINS.length > 0 ? CORS_ORIGINS : defaultOrigins,
    optionsSuccessStatus: 200,
  });
