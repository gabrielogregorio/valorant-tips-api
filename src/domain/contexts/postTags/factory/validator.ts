import type { ValidatorInterface } from '@/domain/common/validators';
import type { PostTagsValueObject } from '@/domain/contexts/postTags/valueObject';
import { PostTagsZodValidator } from '@/infrastructure/contexts/postTags/validator';

export class PostTagsValidatorFactory {
  static create(): ValidatorInterface<PostTagsValueObject> {
    return new PostTagsZodValidator();
  }
}
