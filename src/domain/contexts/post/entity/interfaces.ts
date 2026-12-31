import { UniqueId } from '@/domain/common/utils/UniqueId';
import type { AgentsEntity } from '@/domain/contexts/agents/entity';
import type { PostTagsValueObject } from '@/domain/contexts/postTags/valueObject';
import type { UserEntity } from '@/domain/contexts/user/entity/user';
import type { MapsEntity } from '../../maps/entity';
import type { CreatePostStep } from './post';

export interface PostStepInterface {
  id: UniqueId;
  description: string;
  imageUrl: string;
}

export interface PostEntityInterface {
  delete(): void;
  unpublishPost(): void;
  publishPost(): void;

  changeTags(tags: PostTagsValueObject[]): void;
  changeSteps(steps: CreatePostStep[]): void;
  changeMap(map: MapsEntity[]): void;
  changeAgents(agents: AgentsEntity[]): void;
  changeAuthors(authors: UserEntity[]): void;
  changeDescription(description: string): void;
  changeTitle(title: string): void;

  readonly id: UniqueId;
  readonly createdAt: Date;

  updateAt: Date;
  title: string;
  description: string;
  isDeleted: boolean;
  isPublished: boolean;
  authors: UserEntity[];
  agents: AgentsEntity[];
  maps: MapsEntity[];
  tags: PostTagsValueObject[];
  steps: PostStepInterface[];
}
