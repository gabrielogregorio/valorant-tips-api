import type { ValidatorInterface } from '@/domain/common/validators';
import type { CodeEntity } from '@/domain/contexts/code/entity';
import { CodeZodValidator } from '@/infrastructure/contexts/code/validator';

export class CodeValidatorFactory {
  static create(): ValidatorInterface<CodeEntity> {
    return new CodeZodValidator();
  }
}
