import type { ValidatorInterface } from '@/domain/common/validators';
import type { AgentsEntity } from '@/domain/contexts/agents/entity';
import { ValidationError } from '@/infrastructure/contexts/validationError';
import { z } from 'zod';

export class AgentsZodValidator implements ValidatorInterface<AgentsEntity> {
  private _schema = z.object({
    id: z.string(),
    name: z.string(),
    imageUrl: z.string(),
  });

  public validate(entity: AgentsEntity): void {
    const result = this._schema.safeParse({
      id: entity.id.getValue(),
      name: entity.name,
      imageUrl: entity.imageUrl,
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
