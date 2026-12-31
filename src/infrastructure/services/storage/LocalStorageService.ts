import { randomUUID } from 'node:crypto';
import fsNode from 'node:fs';
import path from 'node:path';
import { StorageServiceInterface } from '@/application/services/StorageServiceInterface';

export class LocalStorageService implements StorageServiceInterface {
  async upload(folder: string, buffer: Buffer): Promise<string> {
    const folderPath = path.join('./public', folder);

    await fsNode.promises.mkdir(folderPath, { recursive: true });

    // UUID e não Date.now(): uploads em paralelo no mesmo milissegundo se sobrescreviam.
    const fileName = `${randomUUID()}.webp`;
    await fsNode.promises.writeFile(path.join(folderPath, fileName), buffer);

    return `/${folder}/${fileName}`;
  }
}
