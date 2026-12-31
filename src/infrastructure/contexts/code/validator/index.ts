import type { ValidatorInterface } from '@/domain/common/validators';
import type { CodeEntity } from '@/domain/contexts/code/entity';
import { ValidationError } from '@/infrastructure/contexts/validationError';
import { z } from 'zod';

export class CodeZodValidator implements ValidatorInterface<CodeEntity> {
  private _schema = z.object({ code: z.string() });

  public validate(entity: CodeEntity): void {
    const result = this._schema.safeParse({
      code: entity.code.getValue(),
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
