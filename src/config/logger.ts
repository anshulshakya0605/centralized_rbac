import pino from "pino";
import { env } from "./env";
import { pinoHttp } from "pino-http";
import { randomUUID } from "crypto";



const isDev = env.NODE_ENV === 'development'

export const logger = pino({
    level: env.LOG_LEVEL,

    // Security: never show the jwt and password in logs
    redact: {
        paths: ['req.headers.authorization', 'req.headers.cookie','req.body.password'],
        censor: '[REDACTED]'
    },
    ...(isDev && {
        transport: {
            target: 'pino-pretty',
            options: {
                colorize: true,
                translateTime: 'SYS:dd-mm-yyyy HH:MM:ss',
                ignore: 'pid,hostname'
            }
        }
    })
})

export const httpLogger = pinoHttp({
    logger,
    genReqId: (req, res) => {
        const existingId = req.headers['x-request-id'];
        if(existingId && typeof existingId === 'string') return existingId;
        const id = randomUUID();
        res.setHeader('X-REQUEST-ID', id); // send id in headers to the client
        return id;
    },

    customLogLevel: (_req, res, err) => {
        if(res.statusCode >= 500) return 'error';
        if(res.statusCode >= 400) return 'warn'
        return 'info'
    }
})