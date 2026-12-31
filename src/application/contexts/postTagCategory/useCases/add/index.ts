import { PostTagCategoryRepositoryInterface } from '@/domain/contexts/postTagCategory/repository';
import { PostTagCategoryValueObject } from '@/domain/contexts/postTagCategory/valueObject';
import { DomainError } from '@/domain/errors';
import {
  CreatePostTagCategoryUseCaseInterface,
  CreatePostTagCategoryUseCaseOutputDtoInterface,
} from './CreatePostTagCategoryUseCaseInterface';

export class CreatePostTagCategoryUseCase implements CreatePostTagCategoryUseCaseInterface {
  constructor(private _postTagCategoryRepository: PostTagCategoryRepositoryInterface) {}

  execute = async (name: string): Promise<CreatePostTagCategoryUseCaseOutputDtoInterface> => {
    if (await this._postTagCategoryRepository.findByName(name)) {
      throw new DomainError('AlreadyExists', `post tag category already exists '${name}'`, { name });
    }

    const postCategoryEntity = PostTagCategoryValueObject.create({
      name,
    });

    const postTagCategory = await this._postTagCategoryRepository.save(postCategoryEntity);

    return {
      id: postTagCategory.id.getValue(),
      name: postTagCategory.name,
    };
  };
}
