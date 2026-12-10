import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
  PayloadTooLargeException,
} from '@nestjs/common';
import { MulterError } from 'multer';
import { LIMITE_PORTADA } from '../multer.config.js';

@Catch(PayloadTooLargeException, MulterError)
export class MulterExceptionFilter implements ExceptionFilter {
  catch(exception: PayloadTooLargeException | MulterError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse();

    const esArchivoMuyGrande =
      exception instanceof PayloadTooLargeException ||
      (exception instanceof MulterError && exception.code === 'LIMIT_FILE_SIZE');

    const message = esArchivoMuyGrande
      ? `La portada supera el tamaño máximo permitido (${LIMITE_PORTADA / (1024 * 1024)} MB)`
      : 'Error al procesar el archivo';

    response.status(HttpStatus.BAD_REQUEST).json({
      statusCode: HttpStatus.BAD_REQUEST,
      message,
      error: 'Bad Request',
    });
  }
}
