import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  private readonly sensitiveFields = [
    'password',
    'currentPassword',
    'newPassword',
    'newPasswordConfirmation',
  ];

  private sanitizeBody(body: any): any {
    if (!body) return body;
    const sanitized = { ...body };
    for (const field of this.sensitiveFields) {
      if (sanitized[field]) sanitized[field] = '***';
    }
    return sanitized;
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, body, ip } = request;
    const userAgent = request.get('user-agent') || '';
    const userId = request.user?.id || 'anonymous';
    const correlationId = request.headers['x-correlation-id'] || '-';
    const controller = context.getClass().name;
    const handler = context.getHandler().name;

    const now = Date.now();

    this.logger.log(
      `→ ${method} ${url} | User: ${userId} | ${correlationId} | ${controller}.${handler}`,
    );

    if (method !== 'GET' && Object.keys(body || {}).length > 0) {
      const sanitizedBody = this.sanitizeBody(body);
      this.logger.debug(`  Body: ${JSON.stringify(sanitizedBody)}`);
    }

    return next.handle().pipe(
      tap(() => {
        const responseTime = Date.now() - now;
        this.logger.log(
          `← ${method} ${url} | ${responseTime}ms | User: ${userId} | ${correlationId}`,
        );
      }),
      catchError((error) => {
        const responseTime = Date.now() - now;
        this.logger.warn(
          `✗ ${method} ${url} | ${responseTime}ms | ${error.status || 500} | ${correlationId} | ${error.message}`,
        );
        return throwError(() => error);
      }),
    );
  }
}
