import type { ValidatorInterface } from '@/domain/common/validators';
import type { PostEntity } from '@/domain/contexts/post/entity/post';
import { ValidationError } from '@/infrastructure/contexts/validationError';
import { z } from 'zod';

export class PostZodValidator implements ValidatorInterface<PostEntity> {
  private _schema = z.object({
    id: z.string(),
    title: z.string(),
  });

  public validate(entity: PostEntity): void {
    const result = this._schema.safeParse({
      id: entity.id.getValue(),
      title: entity.title,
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
