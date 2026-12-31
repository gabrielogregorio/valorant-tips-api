import type { ValidatorInterface } from '@/domain/common/validators';
import { MapsZodValidator } from '@/infrastructure/contexts/maps/validator';
import type { MapsEntity } from '../entity';

export class MapsValidatorFactory {
  static create(): ValidatorInterface<MapsEntity> {
    return new MapsZodValidator();
  }
}
