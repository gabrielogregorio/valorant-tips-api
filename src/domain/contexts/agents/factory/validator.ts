import type { ValidatorInterface } from '@/domain/common/validators';
import type { AgentsEntity } from '@/domain/contexts/agents/entity';
import { AgentsZodValidator } from '@/infrastructure/contexts/agents/validator';

export class AgentsValidatorFactory {
  static create(): ValidatorInterface<AgentsEntity> {
    return new AgentsZodValidator();
  }
}
