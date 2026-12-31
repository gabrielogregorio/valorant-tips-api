import { CodeEntity } from '@/domain/contexts/code/entity';
import { CodeRepositoryInterface } from '@/domain/contexts/code/repository';
import { Code } from './Code';

export class CodeRepository implements CodeRepositoryInterface {
  save = async (code: CodeEntity): Promise<CodeEntity> => {
    const newCode = new Code({
      available: code.available,
      code: code.code.getValue(),
      id: code.id.getValue(),
    });
    await newCode.save();

    return CodeEntity.restore({
      available: Boolean(newCode.available),
      code: String(newCode.code),
      id: String(newCode.id),
    });
  };

  findByCode = async (code: string): Promise<CodeEntity | null> => {
    const codeFound = await Code.findOne({ code });

    if (!codeFound) {
      return null;
    }
    return CodeEntity.restore({
      id: String(codeFound.id),
      available: Boolean(codeFound.available),
      code: String(codeFound.code),
    });
  };

  consume = async (code: string): Promise<CodeEntity | null> => {
    const result = await Code.findOneAndUpdate(
      { code, available: true },
      { $set: { available: false } },
      { new: true },
    );

    if (!result) {
      return null;
    }

    return CodeEntity.restore({
      id: String(result.id),
      available: Boolean(result.available),
      code: String(result.code),
    });
  };

  updateEntity = async (code: CodeEntity): Promise<CodeEntity | null> => {
    const filter = { code: code.code.getValue() };
    const updateTo = { $set: { available: code.available, code: code.code.getValue() } };
    const options = { new: true };
    const result = await Code.findOneAndUpdate(filter, updateTo, options);
    if (!result) {
      return null;
    }
    return CodeEntity.restore({
      id: String(result.id),
      available: Boolean(result.available),
      code: String(result.code),
    });
  };
}
