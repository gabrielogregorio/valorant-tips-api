import type { ValidatorInterface } from '@/domain/common/validators';
import type { PostEntity } from '@/domain/contexts/post/entity/post';
import { PostZodValidator } from '@/infrastructure/contexts/post/validator';

export class PostValidatorFactory {
  static create(): ValidatorInterface<PostEntity> {
    return new PostZodValidator();
  }
}
