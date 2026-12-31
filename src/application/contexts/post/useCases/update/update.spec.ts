import { PostEntity } from '@/domain/contexts/post/entity/post';
import { PostRepositoryInterface } from '@/domain/contexts/post/repository';
import { UserRepositoryInterface } from '@/domain/contexts/user/repository';
import { UpdatePostUseCase } from '.';
import { AgentsRepositoryInterface } from '@/domain/contexts/agents/repository';
import { MapsRepositoryInterface } from '@/domain/contexts/maps/repository';
import { PostTagsRepositoryInterface } from '@/domain/contexts/postTags/repository';

const post = PostEntity.restore({
  id: '123',
  description: 'new description',
  title: 'new title',
  authors: [],
  agents: [],
  maps: [],
  tags: [],
  steps: [],
  createdAt: new Date(),
  updateAt: new Date(),
  isDeleted: false,
  isPublished: false,
});

const mockRepository = (): PostRepositoryInterface => ({
  update: vi.fn().mockImplementation((p) => Promise.resolve(p)),
  save: vi.fn(),
  findById: vi.fn().mockReturnValue(Promise.resolve(post)),
  findAll: vi.fn(),
  findAllByMapAndAgent: vi.fn(),
  countAll: vi.fn(),
  findMapsInPosts: vi.fn(),
  findAgentsByMapInPosts: vi.fn(),
  findMaps: vi.fn(),
  findAgents: vi.fn(),
});

const mockUserRepository = (): UserRepositoryInterface => ({
  save: vi.fn(),
  update: vi.fn(),
  findById: vi.fn(),
  findByIds: vi.fn().mockReturnValue(Promise.resolve([])),
  findOneByUsername: vi.fn(),
  findOneAndDelete: vi.fn(),
  countDocuments: vi.fn(),
});

const mockAgentsRepository = (): AgentsRepositoryInterface => ({
  findByIds: vi.fn().mockReturnValue(Promise.resolve([])),
  save: vi.fn(),
  update: vi.fn(),
  findById: vi.fn(),
  findAll: vi.fn(),
  findByName: vi.fn(),
});

const mockMapsRepository = (): MapsRepositoryInterface => ({
  findByIds: vi.fn().mockReturnValue(Promise.resolve([])),
  save: vi.fn(),
  update: vi.fn(),
  findById: vi.fn(),
  findAll: vi.fn(),
  findByName: vi.fn(),
});

const mockPostTagsRepository = (): PostTagsRepositoryInterface => ({
  findByIds: vi.fn().mockReturnValue(Promise.resolve([])),
  save: vi.fn(),
  findAll: vi.fn(),
  findByName: vi.fn(),
});

describe('UpdatePostUseCase', () => {
  it('should update a a post', async () => {
    const postRepository = mockRepository();
    const userRepository = mockUserRepository();
    const agentsRepository = mockAgentsRepository();
    const mapsRepository = mockMapsRepository();
    const postTagsRepository = mockPostTagsRepository();

    const useCase = new UpdatePostUseCase(
      postRepository,
      userRepository,
      mapsRepository,
      agentsRepository,
      postTagsRepository,
    );

    await useCase.execute(post.id.getValue(), {
      description: post.description,
      title: post.title,
      authorIds: [],
      agentIds: [],
      mapIds: [],
      tagIds: [],
      steps: [],
    });

    expect(postRepository.update).toHaveBeenCalledTimes(1);
  });
});
