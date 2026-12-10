import { BadRequestException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { diskStorage } from 'multer';
import { extname, join } from 'path';

export const UPLOADS_DIR = join(process.cwd(), 'uploads');

export const LIMITE_PORTADA = 2 * 1024 * 1024; // 2 MB

export const MENSAJE_PORTADA_INVALIDA = 'Solo se permiten imágenes jpg, jpeg o png';

export const portadaMulterOptions = {
  storage: diskStorage({
    destination: UPLOADS_DIR,
    filename: (_req, file, cb) => {
      // Nombre único para que dos portadas con el mismo nombre no se sobrescriban
      cb(null, `${randomUUID()}${extname(file.originalname).toLowerCase()}`);
    },
  }),
  fileFilter: (_req: any, file: Express.Multer.File, cb: any) => {
    if (!/^image\/(jpeg|jpg|png)$/.test(file.mimetype)) {
      return cb(new BadRequestException(MENSAJE_PORTADA_INVALIDA), false);
    }
    cb(null, true);
  },
  limits: { fileSize: LIMITE_PORTADA },
};
