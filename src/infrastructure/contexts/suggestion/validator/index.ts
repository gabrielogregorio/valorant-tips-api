import type { ValidatorInterface } from '@/domain/common/validators';
import type { SuggestionEntity } from '@/domain/contexts/suggestion/entity';
import { ValidationError } from '@/infrastructure/contexts/validationError';
import { z } from 'zod';

export class SuggestionZodValidator implements ValidatorInterface<SuggestionEntity> {
  private _schema = z.object({
    id: z.string(),
  });

  public validate(entity: SuggestionEntity): void {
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
