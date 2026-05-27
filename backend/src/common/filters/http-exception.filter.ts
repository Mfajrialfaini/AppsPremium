import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    let message: any =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Terjadi kesalahan pada server internal.';

    // Penanganan khusus untuk pesan validasi (BadRequestException)
    if (exception instanceof BadRequestException) {
      const responseMessage = (exception.getResponse() as any).message;
      if (Array.isArray(responseMessage)) {
        message = 'Validasi gagal: ' + responseMessage.join(', ');
      } else {
        message = responseMessage || 'Permintaan tidak valid.';
      }
    } else if (typeof message === 'object' && message !== null && 'message' in message) {
      message = (message as any).message;
    }

    const errorResponse = {
      success: false,
      message: message,
      data: null,
      error: {
        statusCode: status,
        timestamp: new Date().toISOString(),
        path: request.url,
      },
    };

    response.status(status).json(errorResponse);
  }
}
