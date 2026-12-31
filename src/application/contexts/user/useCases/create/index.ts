import { AppError } from '@/application/errors/AppError';
import { UserEntity } from '@/domain/contexts/user/entity/user';
import { UserRepositoryInterface } from '@/domain/contexts/user/repository';
import { CodeRepositoryInterface } from '@/domain/contexts/code/repository';
import {
  CreateUserInputDtoInterface,
  CreateUserOutputDtoInterface,
  CreateUserUseCaseInterface,
} from '@/application/contexts/user/useCases/create/CreateUserUseCaseInterface';
import { PasswordHasherInterface } from '@/domain/services/PasswordHasherInterface';

export class CreateUserUseCase implements CreateUserUseCaseInterface {
  constructor(
    private _userRepository: UserRepositoryInterface,
    private _codeRepository: CodeRepositoryInterface,
    private _passwordHasher: PasswordHasherInterface,
  ) {}

  execute = async (
    code: string,
    { username, password, imageUrl, name }: CreateUserInputDtoInterface,
  ): Promise<CreateUserOutputDtoInterface> => {
    const userFound = await this._userRepository.findOneByUsername(username);
    if (userFound) {
      throw new AppError('USERNAME_ALREADY_EXISTS', { username });
    }

    // Consumo atômico: dois cadastros simultâneos não conseguem usar o mesmo código.
    const codeEntity = await this._codeRepository.consume(code);
    if (!codeEntity) {
      throw new AppError('CODE_NOT_FOUND', { username });
    }
    const user = UserEntity.create({
      username,
      password: await this._passwordHasher.generateHashPassword(password),
      name,
      imageUrl: imageUrl ?? '',
    });

    if (imageUrl) {
      user.changeImageUrl(imageUrl);
    }

    const userCreated = await this._userRepository.save(user);
    return {
      id: userCreated.id.getValue(),
      username: userCreated.username,
      imageUrl: userCreated.imageUrl,
      name: userCreated.name,
    };
  };
}
