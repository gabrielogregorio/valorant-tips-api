import type { ValidatorInterface } from '@/domain/common/validators';
import type { PostTagsValueObject } from '@/domain/contexts/postTags/valueObject';
import { ValidationError } from '@/infrastructure/contexts/validationError';
import { z } from 'zod';

export class PostTagsZodValidator implements ValidatorInterface<PostTagsValueObject> {
  private _schema = z.object({
    id: z.string(),
    name: z.string(),
    categoryId: z.string(),
  });

  public validate(entity: PostTagsValueObject): void {
    const result = this._schema.safeParse({
      id: entity.id.getValue(),
      name: entity.name,
      categoryId: entity.categoryId.getValue(),
    });

    if (!result?.error) {
      return;
    }

    throw new ValidationError(
      result.error.issues.map((item) => ({
        location: String(item.path[0] ?? ''),
        message: item.message,
        path: item.path.map(String).join('.'),
        type: item.code,
      })),
    );
  }
}
