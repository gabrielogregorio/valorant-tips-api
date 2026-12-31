import type { ValidatorInterface } from '@/domain/common/validators';
import type { SuggestionEntityInterface } from '@/domain/contexts/suggestion/entity/interfaces';
import { SuggestionZodValidator } from '@/infrastructure/contexts/suggestion/validator';

export class SuggestionValidatorFactory {
  static create(): ValidatorInterface<SuggestionEntityInterface> {
    return new SuggestionZodValidator();
  }
}
