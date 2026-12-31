export type HandleAuthTokenPayload = { username: string; name: string; userId: string };

type HandleAuthTokenConfig = {
  expiresIn: string;
  secret: string;
};

type HandleAuthTokenResponse = { errors: null | 'ANY_ERROR'; data: { token: string; userId: string } | null };

export type VerifyAuthTokenResponse =
  { errors: null; data: HandleAuthTokenPayload } | { errors: 'TOKEN_EXPIRED' | 'TOKEN_INVALID'; data: null };

export interface HandleAuthTokenInterface {
  generate(payload: HandleAuthTokenPayload, config: HandleAuthTokenConfig): Promise<HandleAuthTokenResponse>;
  verify(token: string, secret: string): Promise<VerifyAuthTokenResponse>;
}
