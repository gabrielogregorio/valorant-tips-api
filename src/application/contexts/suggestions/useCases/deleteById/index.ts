import { SuggestionRepositoryInterface } from '@/domain/contexts/suggestion/repository';
import { DeleteSuggestionByIdUseCaseInterface } from './DeleteSuggestionByIdUseCaseInterface';

export class DeleteSuggestionByIdUseCase implements DeleteSuggestionByIdUseCaseInterface {
  constructor(private _suggestionRepository: SuggestionRepositoryInterface) {}

  execute = async (id: string): Promise<void> => {
    // findById lança SUGGESTION_NOT_FOUND (404) quando não existe.
    await this._suggestionRepository.findById(id);
    await this._suggestionRepository.deleteById(id);
  };
}
