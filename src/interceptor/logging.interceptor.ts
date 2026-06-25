import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  constructor(private readonly pinoLogger: PinoLogger) {
    this.pinoLogger.setContext(LoggingInterceptor.name);
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;
    const now = Date.now();

    // Log via Pino — structured JSON
    this.pinoLogger.info({ method, url }, `Incoming request: ${method} ${url}`);

    // Log via NestJS Logger — human-readable fallback
    this.logger.log(`Incoming request: ${method} ${url}`);

    return next.handle().pipe(
      tap({
        next: () => {
          const response = context.switchToHttp().getResponse();
          const { statusCode } = response;
          const duration = Date.now() - now;

          this.pinoLogger.info(
            { method, url, statusCode, durationMs: duration },
            `Request completed: ${method} ${url} → ${statusCode} (${duration}ms)`,
          );

          this.logger.log(
            `Request completed: ${method} ${url} → ${statusCode} (${duration}ms)`,
          );
        },
        error: (error: Error) => {
          const duration = Date.now() - now;

          this.pinoLogger.error(
            { method, url, durationMs: duration, error: error.message },
            `Request failed: ${method} ${url} (${duration}ms) — ${error.message}`,
          );

          this.logger.error(
            `Request failed: ${method} ${url} (${duration}ms) — ${error.message}`,
          );
        },
      }),
    );
  }
}
