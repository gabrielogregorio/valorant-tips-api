import { PostRepositoryInterface } from '@/domain/contexts/post/repository';
import { FindAllPostUseCaseInterface, FindAllPostOutputDtoInterface } from './FindAllPostUseCaseInterface';

export class FindAllPostUseCase implements FindAllPostUseCaseInterface {
  constructor(private _postRepository: PostRepositoryInterface) {}

  execute = async ({ agent, map }: { agent?: string; map?: string }): Promise<FindAllPostOutputDtoInterface[]> => {
    const postsItems = await this._postRepository.findAll({ agent, map });

    return postsItems.map((post) => ({
      id: post.id.getValue(),
      title: post.title,
      description: post.description,
      agents: post.agents.map((agentItem) => ({
        id: agentItem.id.getValue(),
        imageUrl: agentItem.imageUrl,
        name: agentItem.name,
      })),

      maps: post.maps.map((mapItem) => ({
        id: mapItem.id.getValue(),
        imageUrl: mapItem.imageUrl,
        name: mapItem.name,
      })),

      tags: post.tags.map((tag) => ({
        id: tag.id.getValue(),
        name: tag.name,
      })),

      steps: post.steps.map((step) => ({
        id: step.id.getValue(),
        description: step.description,
        imageUrl: step.imageUrl,
      })),

      authors: post.authors.map((author) => ({
        id: author.id.getValue(),
        username: author.username,
        imageUrl: author.imageUrl,
      })),
    }));
  };
}
