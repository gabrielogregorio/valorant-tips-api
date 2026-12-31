import { RepositoryInterface } from '@/domain/common/repository/customRepository.interface';
import { CodeEntity } from '@/domain/contexts/code/entity';

export interface CodeRepositoryInterface extends RepositoryInterface<CodeEntity> {
  save: (code: CodeEntity) => Promise<CodeEntity>;
  findByCode: (code: string) => Promise<CodeEntity | null>;
  // Marca o código como usado numa única operação; null se não existir ou já tiver sido usado.
  consume: (code: string) => Promise<CodeEntity | null>;
  updateEntity: (code: CodeEntity) => Promise<CodeEntity | null>; // TODO: trocar para save, para ser agnostico
}
