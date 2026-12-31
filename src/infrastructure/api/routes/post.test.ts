import { createDatabaseMock, createUserMocker, requestMock } from '../../../test/utils';

const databaseMock = createDatabaseMock();

let authorization = { authorization: '' };
let postId = '';

const postFields = {
  title: 'Smoke de céu na A',
  description: 'Funciona no começo do round',
  steps: [
    { description: 'Mire no canto da caixa', imageUrl: '/posts/passo-1.webp' },
    { description: 'Solte o smoke com o botão direito', imageUrl: '/posts/passo-2.webp' },
  ],
};

const editedFields = {
  title: 'Smoke de céu na A (revisado)',
  description: 'Funciona também no meio do round',
  steps: [{ description: 'Mire no canto da caixa', imageUrl: '/posts/passo-1.webp' }],
};

const sendPost = (request: ReturnType<typeof requestMock.post>, fields: typeof postFields) =>
  request
    .set(authorization)
    .field('title', fields.title)
    .field('description', fields.description)
    .field('agentIds', '[]')
    .field('mapIds', '[]')
    .field('steps', JSON.stringify(fields.steps));

beforeAll(async () => {
  await databaseMock.e2eTestConnect();

  const user = await createUserMocker();
  authorization = user.authorization;
});

afterAll(async () => {
  await databaseMock.e2eDrop();
});

describe('Posts', () => {
  it('cria um post com os passos enviados', async () => {
    const res = await sendPost(requestMock.post('/posts'), postFields);
    postId = res.body.data.id;

    expect(res.statusCode).toEqual(201);
    expect(res.body.data).toMatchObject({
      title: postFields.title,
      description: postFields.description,
      authors: [{ username: 'userTest' }],
      steps: [{ description: 'Mire no canto da caixa' }, { description: 'Solte o smoke com o botão direito' }],
    });
  });

  it('recusa criar post sem token', async () => {
    const res = await requestMock.post('/posts').field('title', postFields.title);

    expect(res.statusCode).toEqual(401);
    expect(res.body).toMatchObject({ error: 'TOKEN_IS_INVALID_OR_EXPIRED' });
  });

  it('recusa criar post sem título e sem passos', async () => {
    const res = await requestMock.post('/posts').set(authorization).send({});

    expect(res.statusCode).toEqual(400);
    expect(res.body).toMatchObject({ error: 'PAYLOAD_IS_INVALID' });
  });

  it('recusa passos com JSON inválido com 400, não 500', async () => {
    const res = await requestMock
      .post('/posts')
      .set(authorization)
      .field('title', postFields.title)
      .field('steps', '[{quebrado');

    expect(res.statusCode).toEqual(400);
    expect(res.body).toMatchObject({ error: 'PAYLOAD_IS_INVALID' });
  });

  it('edita o post e mantém o autor', async () => {
    const res = await sendPost(requestMock.put(`/posts/${postId}`), editedFields);

    expect(res.statusCode).toEqual(200);
    expect(res.body.data).toMatchObject({
      id: postId,
      title: editedFields.title,
      description: editedFields.description,
      authors: [{ username: 'userTest' }],
      steps: [{ description: 'Mire no canto da caixa' }],
    });
  });

  it('busca o post editado pelo id', async () => {
    const res = await requestMock.get(`/posts/${postId}`).set(authorization);

    expect(res.statusCode).toEqual(200);
    expect(res.body.data).toMatchObject({ id: postId, title: editedFields.title });
  });

  it('lista os posts', async () => {
    const res = await requestMock.get('/posts');

    expect(res.statusCode).toEqual(200);
    expect(res.body.data).toEqual([expect.objectContaining({ id: postId, title: editedFields.title })]);
  });

  it('apaga o post', async () => {
    const res = await requestMock.delete(`/posts/${postId}`).set(authorization);

    expect(res.statusCode).toEqual(204);
  });

  it('não lista o post apagado', async () => {
    const res = await requestMock.get('/posts');

    expect(res.body.data).toEqual([]);
  });
});
