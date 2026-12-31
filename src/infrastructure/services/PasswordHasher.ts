import { pbkdf2, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { PasswordHasherInterface } from '@/domain/services/PasswordHasherInterface';

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keylen: number,
  options: { N: number; r: number; p: number; maxmem: number },
) => Promise<Buffer>;
const pbkdf2Async = promisify(pbkdf2);

// Parâmetros recomendados pela OWASP para scrypt (N=2^17, r=8, p=1).
const SCRYPT = { N: 2 ** 17, r: 8, p: 1, keylen: 64, saltBytes: 16 };
const SCRYPT_MAXMEM = 256 * 1024 * 1024;
const PREFIX = 'scrypt';

// Formato antigo (PBKDF2 com 100 iterações): só verificado, nunca gerado.
const LEGACY_PBKDF2 = { iterations: 100, keylen: 64, digest: 'sha512' };

const safeEqual = (left: Buffer, right: Buffer) => left.length === right.length && timingSafeEqual(left, right);

export class PasswordHasher implements PasswordHasherInterface {
  async generateHashPassword(password: string): Promise<string> {
    const salt = randomBytes(SCRYPT.saltBytes);
    const hash = await scryptAsync(password, salt, SCRYPT.keylen, {
      N: SCRYPT.N,
      r: SCRYPT.r,
      p: SCRYPT.p,
      maxmem: SCRYPT_MAXMEM,
    });

    return [PREFIX, SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString('base64'), hash.toString('base64')].join('$');
  }

  async passwordIsValid(password: string, hashedPassword: string): Promise<boolean> {
    if (hashedPassword.startsWith(`${PREFIX}$`)) {
      const [, cost, blockSize, parallelization, saltB64, hashB64] = hashedPassword.split('$');
      const expected = Buffer.from(hashB64 ?? '', 'base64');
      const hash = await scryptAsync(password, Buffer.from(saltB64 ?? '', 'base64'), expected.length, {
        N: Number(cost),
        r: Number(blockSize),
        p: Number(parallelization),
        maxmem: SCRYPT_MAXMEM,
      });

      return safeEqual(hash, expected);
    }

    const [salt, originalHash] = hashedPassword.split(':');
    if (!salt || !originalHash) {
      return false;
    }

    const hash = await pbkdf2Async(
      password,
      salt,
      LEGACY_PBKDF2.iterations,
      LEGACY_PBKDF2.keylen,
      LEGACY_PBKDF2.digest,
    );

    return safeEqual(hash, Buffer.from(originalHash, 'hex'));
  }

  needsRehash(hashedPassword: string): boolean {
    return !hashedPassword.startsWith(`${PREFIX}$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$`);
  }
}
