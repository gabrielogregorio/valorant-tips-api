import type { ValidatorInterface } from '@/domain/common/validators';
import type { PostTagCategoryValueObject } from '@/domain/contexts/postTagCategory/valueObject';
import { ValidationError } from '@/infrastructure/contexts/validationError';
import { z } from 'zod';

export class PostTagCategoryZodValidator implements ValidatorInterface<PostTagCategoryValueObject> {
  private _schema = z.object({
    id: z.string(),
    name: z.string(),
  });

  public validate(entity: PostTagCategoryValueObject): void {
    const result = this._schema.safeParse({
      id: entity.id.getValue(),
      name: entity.name,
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
