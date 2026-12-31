import { AgentsRepositoryInterface } from '@/domain/contexts/agents/repository';
import { AgentsEntity } from '@/domain/contexts/agents/entity';
import { DomainError } from '@/domain/errors';
import { CreateAgentUseCaseInterface, CreateAgentUseCaseOutputDtoInterface } from './CreateAgentUseCaseInterface';

export class CreateAgentUseCase implements CreateAgentUseCaseInterface {
  constructor(private _agentRepository: AgentsRepositoryInterface) {}

  execute = async (name: string, imageUrl: string): Promise<CreateAgentUseCaseOutputDtoInterface> => {
    if (await this._agentRepository.findByName(name)) {
      throw new DomainError('AlreadyExists', `agent name '${name}' already exists`, {
        name,
      });
    }

    const agent = AgentsEntity.create({
      imageUrl,
      name,
    });

    const agentCreated = await this._agentRepository.save(agent);
    return {
      id: agentCreated.id.getValue(),
      imageUrl: agentCreated.imageUrl,
      name: agentCreated.name,
    };
  };
}
