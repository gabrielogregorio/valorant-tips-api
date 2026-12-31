import {
  LoginUseCaseInputDtoInterface,
  LoginUseCaseInterface,
  LoginUseCaseOutputDtoInterface,
} from '@/application/contexts/auth/useCases/login/LoginUseCaseInterface';
import { AppError } from '@/application/errors/AppError';
import { UserRepositoryInterface } from '@/domain/contexts/user/repository';
import { PasswordHasherInterface } from '@/domain/services/PasswordHasherInterface';
import { HandleAuthTokenInterface } from '@/application/services/HandleAuthToken';

const ONE_SECOND_IN_MS = 1000;
const ONE_MINUTES_IN_SECONDS = 60;
const ONE_HOUR_IN_MINUTES = 60;

export class LoginUseCase implements LoginUseCaseInterface {
  constructor(
    private _userRepository: UserRepositoryInterface,
    private _passwordHasher: PasswordHasherInterface,
    private _handleAuthToken: HandleAuthTokenInterface,
    private _jwtSecret: string,
  ) {}

  private _geTimeToExpiresToken() {
    const durationHours = 8;

    const expiresAt = new Date(
      Date.now() + durationHours * ONE_HOUR_IN_MINUTES * ONE_MINUTES_IN_SECONDS * ONE_SECOND_IN_MS,
    );
    const expiresAtIso = expiresAt.toISOString();

    return { expiresAtIso, durationHours };
  }

  execute = async ({ username, password }: LoginUseCaseInputDtoInterface): Promise<LoginUseCaseOutputDtoInterface> => {
    const user = await this._userRepository.findOneByUsername(username);
    const passwordIsValid = user ? await this._passwordHasher.passwordIsValid(password, user.password) : false;

    // Mesma resposta para usuário inexistente e senha errada: não revela quais usuários existem.
    if (!user || !passwordIsValid) {
      throw new AppError('INVALID_CREDENTIALS', { username });
    }

    if (this._passwordHasher.needsRehash(user.password)) {
      user.changePassword(await this._passwordHasher.generateHashPassword(password));
      await this._userRepository.update(user.id.getValue(), user);
    }

    const { durationHours, expiresAtIso } = this._geTimeToExpiresToken();

    const handleAuthToken = await this._handleAuthToken.generate(
      { username: user.username, name: user.name, userId: user.id.getValue() },
      {
        expiresIn: `${durationHours}h`,
        secret: this._jwtSecret,
      },
    );

    if (handleAuthToken.errors !== null || !handleAuthToken.data) {
      throw new AppError('INTERNAL_ERROR', handleAuthToken);
    }

    return {
      userId: handleAuthToken.data.userId,
      token: handleAuthToken.data.token,
      expiresAtIso,
    };
  };
}
