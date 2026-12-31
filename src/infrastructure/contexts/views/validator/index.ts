import type { ValidatorInterface } from '@/domain/common/validators';
import type { ViewsValueObject } from '@/domain/contexts/views/valueObject';
import { ValidationError } from '@/infrastructure/contexts/validationError';
import { z } from 'zod';

export class ViewsZodValidator implements ValidatorInterface<ViewsValueObject> {
  private _schema = z.object({
    ip: z.string(),
  });

  public validate(entity: ViewsValueObject): void {
    const result = this._schema.safeParse({
      ip: entity.ip,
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
