import type { ValidatorInterface } from '@/domain/common/validators';
import type { PostTagCategoryValueObject } from '@/domain/contexts/postTagCategory/valueObject';
import { PostTagCategoryZodValidator } from '@/infrastructure/contexts/postTagCategory/validator';

export class PostTagCategoryValidatorFactory {
  static create(): ValidatorInterface<PostTagCategoryValueObject> {
    return new PostTagCategoryZodValidator();
  }
}
