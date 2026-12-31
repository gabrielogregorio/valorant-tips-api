import type { ValidatorInterface } from '@/domain/common/validators';
import type { MapsEntity } from '@/domain/contexts/maps/entity';
import { ValidationError } from '@/infrastructure/contexts/validationError';
import { mapSchema } from './schema';

export class MapsZodValidator implements ValidatorInterface<MapsEntity> {
  private _schema = mapSchema;

  public validate(entity: MapsEntity): void {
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
