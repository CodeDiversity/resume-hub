import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal server error';

    let userMessage: string;
    let errorDetails: any = null;

    // Handle validation errors (BadRequestException)
    if (status === HttpStatus.BAD_REQUEST && typeof exceptionResponse !== 'string') {
      const validationResponse = exceptionResponse as any;
      if (validationResponse.message && Array.isArray(validationResponse.message)) {
        // Extract first validation error or join multiple
        const messages = validationResponse.message;
        if (messages.length > 0) {
          const firstError = messages[0];
          if (typeof firstError === 'string') {
            userMessage = firstError;
          } else if (firstError.constraints) {
            // class-validator format: { property: "value", constraints: { constraint: "message" } }
            const constraints = Object.values(firstError.constraints);
            userMessage = `${firstError.property}: ${constraints[0]}`;
          } else {
            userMessage = 'Please check your input and try again.';
          }
        } else {
          userMessage = 'Please check your input and try again.';
        }
        errorDetails = messages;
      } else if (validationResponse.message) {
        userMessage = validationResponse.message;
      } else {
        userMessage = 'Please check your input and try again.';
      }
    } else if (typeof exceptionResponse === 'string') {
      userMessage = exceptionResponse;
    } else {
      userMessage = (exceptionResponse as any).message || 'Internal server error';
    }

    const errorCode = (exceptionResponse as any).errorCode || null;

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message: userMessage,
      ...(errorCode && { errorCode }),
      ...(errorDetails && { details: errorDetails }),
    };

    if (status >= 500) {
      this.logger.error(
        `${request.method} ${request.url} ${status}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    } else {
      this.logger.warn(
        `${request.method} ${request.url} ${status} - ${userMessage}`,
      );
    }

    response.status(status).json(errorResponse);
  }
}
