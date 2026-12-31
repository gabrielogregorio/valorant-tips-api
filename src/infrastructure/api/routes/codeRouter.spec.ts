import { SECURITY_CODE } from '@/api/config/envs';
import { createDatabaseMock, requestMock } from '../../../test/utils';

const databaseMock = createDatabaseMock();

let codeGenerate = '';
const validKey = { securityCode: SECURITY_CODE };

describe('GenerateUserKeys', () => {
  beforeAll(async () => {
    await databaseMock.e2eTestConnect();
  });

  afterAll(async () => {
    await databaseMock.e2eDrop();
    await databaseMock.close();
  });

  it('should create a user key', async () => {
    const res = await requestMock.post('/code').send(validKey);

    expect(res.statusCode).toEqual(200);
    expect(res.body.token.length).toBeGreaterThan(10);
    codeGenerate = res.body.token;
  });

  it('should block generation key with invalid token', async () => {
    const res = await requestMock.post('/code').send({ securityCode: 'Qualquer chave' });
    expect(res.statusCode).toEqual(401);
    expect(res.body).toMatchObject({ error: 'TOKEN_IS_INVALID_OR_EXPIRED' });
  });

  it('should register a user', async () => {
    const newUser = await requestMock.post('/users').send({
      code: codeGenerate,
      username: 'username test',
      name: 'Nome de teste',
      password: 'example password',
    });

    expect(newUser.body).toEqual({});
  });

  it('should make authentication with valid user', async () => {
    const newUser = await requestMock.post('/auth').send({
      username: 'username test',
      password: 'example password',
    });

    expect(newUser.statusCode).toEqual(200);
    expect(newUser.body).toEqual({
      userId: expect.any(String),
      token: expect.any(String),
      expiresAtIso: expect.any(String),
    });
  });

  it('should block register with repeated token', async () => {
    const res = await requestMock.post('/users').send({
      code: codeGenerate,
      username: 'outro usuario',
      name: 'Nome de teste',
      password: 'example password',
    });

    expect(res.body).toMatchObject({ error: 'CODE_NOT_FOUND' });
    expect(res.statusCode).toEqual(404);
  });
});
