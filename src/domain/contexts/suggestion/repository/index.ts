import { RepositoryInterface } from '@/domain/common/repository/customRepository.interface';
import { SuggestionEntityInterface } from '@/domain/contexts/suggestion/entity/interfaces';

export interface SuggestionRepositoryInterface extends RepositoryInterface<SuggestionEntityInterface> {
  save: (suggestion: SuggestionEntityInterface) => Promise<SuggestionEntityInterface>;
  findAll: () => Promise<SuggestionEntityInterface[]>;
  update: (suggestion: SuggestionEntityInterface) => Promise<SuggestionEntityInterface | null>;
  findById: (id: string) => Promise<SuggestionEntityInterface>;
  deleteById: (id: string) => Promise<void>;
  count: () => Promise<number>;
}
