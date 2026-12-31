// Dados do usuário autenticado, preenchidos pelo middleware userAuth.
declare global {
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/naming-convention -- nome imposto pelo Express
    interface Request {
      data: {
        userId: string;
        file: string;
      };
    }
  }
}

export {};
