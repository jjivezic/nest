import { Params } from 'nestjs-pino';
import { randomUUID } from 'crypto';

export const loggerConfig: Params = {
  pinoHttp: {
    level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    transport:
      process.env.NODE_ENV !== 'production'
        ? {
            target: 'pino-pretty',
            options: {
              colorize: true,
              translateTime: 'SYS:yyyy-mm-dd HH:MM:ss.l',
              ignore: 'pid,hostname',
            },
          }
        : undefined,
    redact: {
      paths: ['req.headers.authorization', 'req.headers.cookie', 'body.password', 'body.token'],
      censor: '[REDACTED]',
    },
    // Disabled — logging interceptor handles request/response logging
    autoLogging: false,
    genReqId: () => randomUUID(),
    customAttributeKeys: {
      req: 'request',
      res: 'response',
      err: 'error',
    },
    serializers: {
      req: (req) => ({
        method: req.method,
        url: req.url,
        requestId: req.id,
      }),
      res: (res) => ({
        statusCode: res.statusCode,
      }),
      err: (err) => ({
        type: err.type,
        message: err.message,
        stack: err.stack,
      }),
    },
  },
};
