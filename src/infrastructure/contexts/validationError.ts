type ErrorsType = {
  type: string;
  message: string;
  path: string;
  location: string;
};

export class ValidationError extends Error {
  errors: ErrorsType[];

  constructor(errors: ErrorsType[]) {
    super(errors.map((item) => `${item.path}: ${item.message}`).join('; ') || 'Invalid state');
    this.name = 'ValidationError';
    this.errors = errors;
  }
}
