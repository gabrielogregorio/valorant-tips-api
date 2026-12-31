import type { ValidatorInterface } from '@/domain/common/validators';
import type { ViewsValueObject } from '@/domain/contexts/views/valueObject';
import { ViewsZodValidator } from '@/infrastructure/contexts/views/validator';

export class ViewsValidatorFactory {
  static create(): ValidatorInterface<ViewsValueObject> {
    return new ViewsZodValidator();
  }
}
