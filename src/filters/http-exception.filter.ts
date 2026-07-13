import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse() as
      | string
      | {
          message?: string | string[];
          errors?: unknown;
        };

    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : (exceptionResponse.message ?? exception.message);

    response.status(status).json({
      statusCode: status,
      message,
      errors:
        typeof exceptionResponse === 'string'
          ? null
          : (exceptionResponse.errors ?? null),
      status: false,
      stack: exception.stack,
      path: request.url,
    });
  }
}
