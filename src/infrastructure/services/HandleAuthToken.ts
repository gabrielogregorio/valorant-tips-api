import { SignJWT, jwtVerify, errors as joseErrors } from 'jose';
import { Log } from '@/infrastructure/api/logs';
import {
  HandleAuthTokenInterface,
  HandleAuthTokenPayload,
  VerifyAuthTokenResponse,
} from '@/application/services/HandleAuthToken';

const ALGORITHM = 'HS256';

const encodeSecret = (secret: string) => new TextEncoder().encode(secret);

export class HandleAuthToken implements HandleAuthTokenInterface {
  async generate(payload: HandleAuthTokenPayload, config: { expiresIn: string; secret: string }) {
    try {
      const token = await new SignJWT({ ...payload })
        .setProtectedHeader({ alg: ALGORITHM })
        .setSubject(payload.userId)
        .setIssuedAt()
        .setExpirationTime(config.expiresIn)
        .sign(encodeSecret(config.secret));

      return { data: { token, userId: payload.userId }, errors: null };
    } catch (error) {
      const context = error instanceof Error ? { message: error.message, name: error.name } : { error: String(error) };
      Log.error('Error on generate token', context);
      return { data: null, errors: 'ANY_ERROR' as const };
    }
  }

  async verify(token: string, secret: string): Promise<VerifyAuthTokenResponse> {
    try {
      const { payload } = await jwtVerify(token, encodeSecret(secret), { algorithms: [ALGORITHM] });
      const { username, name, userId } = payload;

      if (typeof username !== 'string' || typeof userId !== 'string') {
        return { errors: 'TOKEN_INVALID', data: null };
      }

      return { errors: null, data: { username, name: typeof name === 'string' ? name : '', userId } };
    } catch (error) {
      if (error instanceof joseErrors.JWTExpired) {
        return { errors: 'TOKEN_EXPIRED', data: null };
      }

      return { errors: 'TOKEN_INVALID', data: null };
    }
  }
}
