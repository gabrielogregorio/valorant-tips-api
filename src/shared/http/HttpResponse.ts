/* eslint-disable id-length */
import { Response } from 'express';

export interface HttpEnvelopeInterface<T> {
  data: T;
  meta?: {
    page?: number;
    total?: number;
    timestamp: string;
  };
}

export class HttpResponse {
  static ok<T>(res: Response, data: T, meta?: HttpEnvelopeInterface<T>['meta']): Response {
    const envelope: HttpEnvelopeInterface<T> = {
      data,
      meta: {
        timestamp: new Date().toISOString(),
        ...meta,
      },
    };
    return res.status(200).json(envelope);
  }

  static created<T>(res: Response, data: T): Response {
    return res.status(201).json({ data, meta: { timestamp: new Date().toISOString() } });
  }

  static noContent(res: Response): Response {
    return res.status(204).send();
  }
}
