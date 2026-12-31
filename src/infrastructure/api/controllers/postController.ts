/* eslint-disable max-params */
import { Request, Response, Express } from 'express';
import { CreatePostUseCaseInterface } from '@/application/contexts/post/useCases/create/CreatePostUseCaseInterface';
import { UpdatePostUseCaseInterface } from '@/application/contexts/post/useCases/update/UpdatePostUseCaseInterface';
import { FindPostByIdOrThrowUseCaseInterface } from '@/application/contexts/post/useCases/findByIdOrThrow/IFindPostByIdOrThrowUseCase';
import { FindAllPostUseCaseInterface } from '@/application/contexts/post/useCases/findAll/FindAllPostUseCaseInterface';
import { FindAllByMapAndAgentUseCaseInterface } from '@/application/contexts/post/useCases/findAllByMapAndAgent/FindAllByMapAndAgentUseCaseInterface';
import { DeletePostUseCaseInterface } from '@/application/contexts/post/useCases/deleteById/DeletePostUseCaseInterface';
import { StorageServiceInterface } from '@/application/services/StorageServiceInterface';
import { HandleUploadFileInterface } from '@/application/services/HandleUploadFileInterface';
import { HttpResponse } from '@/shared/http/HttpResponse';
import { useValidation } from '../middlewares/useValidation';
import { schemaCreatePost } from '../routes/createPost.schema';
import { schemaUpdatePosts } from '../routes/updatePost.schema';
import { PostPresenter } from '@/application/contexts/post/presenters/PostPresenter';
import { PostControllerInterface } from './PostControllerInterface';
import { statusCode } from '../config/statusCode';
import { getImagePath } from '../helpers/getImagePath';

export class PostController implements PostControllerInterface {
  folderPostsSteps: string = 'posts';

  constructor(
    private _createPostUseCase: CreatePostUseCaseInterface,
    private _updatePostUseCase: UpdatePostUseCaseInterface,
    private _findPostByIdOrThrowUseCase: FindPostByIdOrThrowUseCaseInterface,
    private _findAllPostUseCase: FindAllPostUseCaseInterface,
    private _findAllByMapAndAgentUseCase: FindAllByMapAndAgentUseCaseInterface,
    private _deletePostUseCase: DeletePostUseCaseInterface,
    private _handleUploadFile: HandleUploadFileInterface,
    private _storageService: StorageServiceInterface,
  ) {}

  private _processSteps = async (
    steps: { id?: string; description: string; imageUrl?: string; imageField?: string }[],
    files: Express.Multer.File[] | undefined,
  ) => {
    const fileMap = new Map<string, Express.Multer.File>();
    files?.forEach((file) => fileMap.set(file.fieldname, file));

    return Promise.all(
      steps.map(async (step) => {
        const file = step.imageField ? fileMap.get(step.imageField) : undefined;
        let { imageUrl } = step;

        if (file) {
          const processed = await this._handleUploadFile.process({ buffer: file.buffer });
          imageUrl = getImagePath(await this._storageService.upload(this.folderPostsSteps, processed.data));
        }

        return { id: step.id, description: step.description, imageUrl: imageUrl ?? '' };
      }),
    );
  };

  createPost = async (req: Request, res: Response): Promise<Response> => {
    const { body } = useValidation(req, schemaCreatePost);
    const steps = await this._processSteps(body.steps, req.files as Express.Multer.File[] | undefined);

    const post = await this._createPostUseCase.execute({
      title: body.title,
      description: body.description,
      authorIds: [req.data.userId],
      tagIds: body.tagIds,
      agentIds: body.agentIds,
      mapIds: body.mapIds,
      steps,
    });

    return HttpResponse.created(res, PostPresenter.toViewModel(post));
  };

  updatePost = async (req: Request, res: Response): Promise<Response> => {
    const { body, params } = useValidation(req, schemaUpdatePosts);
    const steps = await this._processSteps(body.steps, req.files as Express.Multer.File[] | undefined);

    const post = await this._updatePostUseCase.execute(params.id, {
      title: body.title,
      description: body.description,
      authorIds: [req.data.userId],
      tagIds: body.tagIds,
      agentIds: body.agentIds,
      mapIds: body.mapIds,
      steps,
    });

    return HttpResponse.ok(res, PostPresenter.toViewModel(post));
  };

  get = async (req: Request, res: Response): Promise<Response> => {
    const id = String(req.params.id);

    const post = await this._findPostByIdOrThrowUseCase.execute(id);

    return HttpResponse.ok(res, PostPresenter.toViewModel(post));
  };

  getPosts = async (req: Request, res: Response) => {
    const { agent, map } = req.query as { agent: string; map: string };
    const posts = await this._findAllPostUseCase.execute({ agent, map });

    return HttpResponse.ok(res, PostPresenter.toViewModelList(posts));
  };

  getPostsByMapAndAgent = async (req: Request, res: Response) => {
    const { agent, map } = req.params as { agent: string; map: string };

    const posts = await this._findAllByMapAndAgentUseCase.execute({ agent, map });

    return res.status(statusCode.SUCCESS.code).json({
      posts,
    });
  };

  delete = async (req: Request, res: Response): Promise<Response> => {
    const idPost = String(req.params.id);
    const userId = req.data.userId as string;

    await this._deletePostUseCase.execute(idPost, userId);

    return HttpResponse.noContent(res);
  };
}
