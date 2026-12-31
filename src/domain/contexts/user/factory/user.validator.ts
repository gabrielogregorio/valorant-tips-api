import type { ValidatorInterface } from '@/domain/common/validators';
import type { UserEntity } from '@/domain/contexts/user/entity/user';
import { UserZodValidator } from '@/infrastructure/contexts/user/validator';

export class UserValidatorFactory {
  static create(): ValidatorInterface<UserEntity> {
    return new UserZodValidator();
  }
}
