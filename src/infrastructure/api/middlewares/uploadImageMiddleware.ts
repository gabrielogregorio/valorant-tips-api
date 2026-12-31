import multer from 'multer';
import { convertMegabytesToBytes } from '@/api/helpers/conversors';

const LIMIT_SIZE_UPLOAD_IN_BYTES = convertMegabytesToBytes(5);
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export class UploadFormatError extends Error {
  constructor() {
    super('Formato de imagem inválido: use JPEG, PNG ou WebP');
    this.name = 'UploadFormatError';
  }
}

// O mimetype vem do cliente; a garantia real é o sharp reprocessar a imagem depois.
const fileFilter: multer.Options['fileFilter'] = (_req, file, callback) => {
  if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
    callback(null, true);
    return;
  }

  callback(new UploadFormatError());
};

export const uploadImageMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: LIMIT_SIZE_UPLOAD_IN_BYTES, files: 1 },
  fileFilter,
});

export const uploadImagesMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: LIMIT_SIZE_UPLOAD_IN_BYTES, files: 20 },
  fileFilter,
});
