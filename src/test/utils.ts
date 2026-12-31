import supertest from 'supertest';
import { SECURITY_CODE } from '@/api/config/envs';
import { Database } from '@/api/database/database';
import { app } from '@/infrastructure/api/app';

const mockTests = {
  username2: 'userTest',
  password2: 'userTest',
};

export const requestMock = supertest(app);

export const createDatabaseMock = () => new Database({ verbose: false });

export const handleAuthToken = async (requestMockItem: typeof requestMock): Promise<string> => {
  const res = await requestMockItem.post('/code').send({ securityCode: SECURITY_CODE });

  return res.body.token;
};

export const createUserMocker = async (): Promise<{
  userId: string;
  authorization: { authorization: string };
}> => {
  const code = await handleAuthToken(requestMock);

  await requestMock
    .post('/users')
    .send({ username: mockTests.username2, password: mockTests.password2, code, name: 'Nome de teste' });

  const responseLogin = await requestMock
    .post('/auth')
    .send({ username: mockTests.username2, password: mockTests.password2 });

  return {
    userId: responseLogin.body.userId,
    authorization: { authorization: `Bearer ${responseLogin.body.token}` },
  };
};

export const createPostMocker = async (authorization: { authorization: string }): Promise<{ postId: string }> => {
  const response = await requestMock
    .post('/posts')
    .set(authorization)
    .field('title', 'Titulo de um post de teste')
    .field('description', 'Descrição de teste')
    .field('agentIds', '[]')
    .field('mapIds', '[]')
    .field('steps', JSON.stringify([{ description: 'Primeiro mire no ponto indicado', imageUrl: '/posts/a.webp' }]));

  return { postId: response.body.data.id };
};
