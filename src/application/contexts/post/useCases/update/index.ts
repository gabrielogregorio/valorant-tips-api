/* eslint-disable max-params */
import { PostRepositoryInterface } from '@/domain/contexts/post/repository';
import { UserRepositoryInterface } from '@/domain/contexts/user/repository';
import { MapsRepositoryInterface } from '@/domain/contexts/maps/repository';
import { AgentsRepositoryInterface } from '@/domain/contexts/agents/repository';
import { DomainError } from '@/domain/errors';
import { PostTagsRepositoryInterface } from '@/domain/contexts/postTags/repository';
import {
  UpdatePostInputDtoInterface,
  UpdatePostOutputDtoInterface,
  UpdatePostUseCaseInterface,
} from './UpdatePostUseCaseInterface';

export class UpdatePostUseCase implements UpdatePostUseCaseInterface {
  constructor(
    private _postRepository: PostRepositoryInterface,
    private _userRepository: UserRepositoryInterface,
    private _mapsRepository: MapsRepositoryInterface,
    private _agentsRepository: AgentsRepositoryInterface,
    private _postTagsRepository: PostTagsRepositoryInterface,
  ) {}

  execute = async (id: string, payload: UpdatePostInputDtoInterface): Promise<UpdatePostOutputDtoInterface> => {
    const { title, description, agentIds, authorIds, mapIds, steps, tagIds } = payload;

    const authors = await this._userRepository.findByIds(authorIds);
    if (authors.length !== new Set(authorIds).size) {
      throw new DomainError('NotFound', `user '${authorIds}' not found`, { authorIds });
    }

    const agents = await this._agentsRepository.findByIds(agentIds);
    if (agents.length !== new Set(agentIds).size) {
      throw new DomainError('NotFound', `agents '${agentIds}' not found`, { agentIds });
    }

    const maps = await this._mapsRepository.findByIds(mapIds);
    if (maps.length !== new Set(mapIds).size) {
      throw new DomainError('NotFound', `maps '${mapIds}' not found`, { mapIds });
    }

    const tags = await this._postTagsRepository.findByIds(tagIds);
    if (tags.length !== new Set(tagIds).size) {
      throw new DomainError('NotFound', `tags '${tagIds}' not found`, { tagIds });
    }

    const postTopdate = await this._postRepository.findById(id);
    if (!postTopdate) {
      throw new DomainError('NotFound', `post '${id}' not found`, { id });
    }

    postTopdate.changeTitle(title);
    postTopdate.changeDescription(description);
    postTopdate.changeAgents(agents);
    postTopdate.changeMap(maps);
    postTopdate.changeTags(tags);
    postTopdate.changeSteps(steps);

    const postUpdated = await this._postRepository.update(postTopdate);

    return {
      id: postUpdated.id.getValue(),
      title: postUpdated.title,
      description: postUpdated.description,
      agents: postUpdated.agents.map((agent) => ({
        id: agent.id.getValue(),
        imageUrl: agent.imageUrl,
        name: agent.name,
      })),

      maps: postUpdated.maps.map((map) => ({
        id: map.id.getValue(),
        imageUrl: map.imageUrl,
        name: map.name,
      })),

      tags: postUpdated.tags.map((tag) => ({
        id: tag.id.getValue(),
        name: tag.name,
      })),

      steps: postUpdated.steps.map((step) => ({
        id: step.id.getValue(),
        description: step.description,
        imageUrl: step.imageUrl,
      })),

      authors: postUpdated.authors.map((author) => ({
        id: author.id.getValue(),
        username: author.username,
        imageUrl: author.imageUrl,
      })),
    };
  };
}
