import type { ValidatorInterface } from '@/domain/common/validators';
import type { UserEntity } from '@/domain/contexts/user/entity/user';
import { ValidationError } from '@/infrastructure/contexts/validationError';
import { z } from 'zod';

export class UserZodValidator implements ValidatorInterface<UserEntity> {
  private _schema = z.object({
    id: z.string(),
  });

  public validate(entity: UserEntity): void {
    const result = this._schema.safeParse({
      id: entity.id.getValue(),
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
