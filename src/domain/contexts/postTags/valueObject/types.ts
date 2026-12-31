import { UniqueId } from '@/domain/common/utils/UniqueId';

export interface PostTagsValueObjectInterface {
  id: UniqueId;
  name: string;
  categoryId: UniqueId;
}
